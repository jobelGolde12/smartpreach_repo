import { NextRequest, NextResponse, after } from 'next/server'
import { fetchVerse, searchByKeyword, BibleVerse } from '@/lib/bibleApi'
import { saveVerses, logSearchAndEvent, logUsageEvent } from '@/lib/serverActions'
import { searchVersesLocally, initializeDatabase } from '@/lib/turso'
import { sanitizeQuery, isValidVerseQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'
import { rankedSearch } from '@/lib/searchEngine'
import { BIBLE_BOOKS } from '@/lib/bibleData'
import { logger } from '@/lib/logger'

/** Marks the deliberate skip of the local-first search for non-KJV translations. */
class SkipLocalSearch extends Error {}

async function searchAllSources(
  query: string,
  translation: string = 'kjv',
  filters?: { testament?: 'Old' | 'New'; book?: string }
): Promise<{ verses: BibleVerse[]; fromLocal?: boolean }> {
  let results: BibleVerse[] = []
  // Fetched once and reused by both the ranked attempt and the raw fallback.
  let localVerses: Awaited<ReturnType<typeof searchVersesLocally>> | null = null
  let localSearchFailed = false

  // The local verse store only holds KJV text, so it can only answer KJV requests. For any
  // other translation, going local-first would hand back KJV text labelled as that translation
  // (e.g. the secondary pane in parallel mode showing KJV twice).
  const useLocalFirst = translation === 'kjv'

  // 1. Try local ranked search first
  try {
    if (!useLocalFirst) throw new SkipLocalSearch()
    localVerses = await searchVersesLocally(query, 50)
    if (localVerses.length > 0) {
      // Map to SearchHit format for ranked search
      const corpus = localVerses.map((v) => {
        const bookInfo = BIBLE_BOOKS.find(b => b.name === v.book)
        return {
          reference: v.reference,
          text: v.text,
          book: v.book,
          chapter: v.chapter,
          verse: v.verse,
          testament: bookInfo?.testament || 'New',
        }
      })
      const hits = rankedSearch(corpus, query, filters)
      if (hits.length > 0) {
        return {
          verses: hits.map((h) => ({
            book_name: h.book,
            book_id: '',
            chapter: h.chapter,
            verse: h.verse,
            text: h.text,
            reference: h.reference,
          })),
          fromLocal: true,
        }
      }
    }
  } catch (error) {
    if (!(error instanceof SkipLocalSearch)) {
      localSearchFailed = true
      logger.warn('verses.local_search_failed', { error: error instanceof Error ? error.message : String(error) })
    }
  }

  // 2. Try keyword map
  try {
    results = await searchByKeyword(query, translation)
    if (results.length > 0) {
      return { verses: results }
    }
  } catch (error) {
    logger.warn('verses.keyword_search_failed', { error: error instanceof Error ? error.message : String(error) })
  }

  // 3. Try direct verse reference fetch from bible-api.com
  try {
    results = await fetchVerse(query, translation)
    if (results.length > 0) {
      return { verses: results }
    }
  } catch (error) {
    logger.warn('verses.reference_fetch_failed', { error: error instanceof Error ? error.message : String(error) })
  }

  // 4. Fallback to the raw local results (reusing the earlier query; only retry
  // when that query itself failed, so the database is never hit twice).
  try {
    // Also runs for non-KJV requests, where the local lookup was skipped above, so those
    // still get a last-resort answer when the remote sources have nothing.
    const localResults = localVerses ?? (localSearchFailed || !useLocalFirst ? await searchVersesLocally(query) : [])
    if (localResults.length > 0) {
      return {
        verses: localResults.map((v) => ({
          book_name: v.book,
          book_id: '',
          chapter: v.chapter,
          verse: v.verse,
          text: v.text,
          reference: v.reference,
        })),
        fromLocal: true,
      }
    }
  } catch (error) {
    logger.warn('verses.local_fallback_failed', { error: error instanceof Error ? error.message : String(error) })
  }

  return { verses: results }
}

export async function GET(request: NextRequest) {
  // Memoized: this is a no-op after the first call in a process.
  await initializeDatabase()
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`verses:get:${ip}`, 60, 60_000)
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests, please try again shortly.' }, { status: 429, headers: { 'Retry-After': '60' } })
  }

  const searchParams = request.nextUrl.searchParams
  const rawQuery = searchParams.get('q')

  if (!rawQuery) {
    return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 })
  }
  const query = sanitizeQuery(rawQuery, 120)
  if (!isValidVerseQuery(query)) {
    return NextResponse.json({ error: 'Invalid query' }, { status: 400 })
  }

  const translation = sanitizeQuery(String(searchParams.get('translation') || 'kjv'), 10) || 'kjv'
  const testament = searchParams.get('testament') as 'Old' | 'New' | undefined
  const book = searchParams.get('book') || undefined
  const filters: { testament?: 'Old' | 'New'; book?: string } = {}
  if (testament === 'Old' || testament === 'New') filters.testament = testament
  if (book) filters.book = sanitizeQuery(book, 40)
  const done = logger.timer('verses.search')
  try {
    const { verses, fromLocal } = await searchAllSources(query, translation, Object.keys(filters).length ? filters : undefined)

    done('ok', { query, translation, source: fromLocal ? 'local' : 'api', resultCount: verses.length })

    // Analytics must not delay the verse response, and must still complete
    // after the response is sent, so run it in Next's `after()` phase.
    after(() =>
      logSearchAndEvent(query, verses.length, {
        reference: query,
        result_count: verses.length,
        translation,
        source: fromLocal ? 'local' : 'api',
      })
    )

    return NextResponse.json({ verses, reference: query, translation, source: fromLocal ? 'local' : 'api' }, { headers: { 'X-RateLimit-Remaining': String(rl.remaining) } })
  } catch (error) {
    done('error', { query, translation })
    logger.error('verses.search_failed', error, { query, translation })
    return NextResponse.json(
      { error: 'Failed to fetch verses' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const ip = clientIpFromHeaders(request.headers)
  const rl = rateLimit(`verses:post:${ip}`, 30, 60_000)
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': '60' } })
  }
  try {
    const body = await request.json()
    const { reference, verses } = body

    if (!reference || !verses || !Array.isArray(verses)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const cleanRef = sanitizeQuery(String(reference), 80)
    if (!isValidVerseQuery(cleanRef)) return NextResponse.json({ error: 'Invalid reference' }, { status: 400 })
    if (verses.length > 10) return NextResponse.json({ error: 'Too many verses' }, { status: 400 })

    // Validate each verse payload minimally to avoid injection, then persist
    // the whole set in one write batch instead of one round trip per verse.
    const validVerses = verses
      .filter((verse) => verse?.book_name && verse?.text)
      .map((verse) => ({
        book: sanitizeQuery(String(verse.book_name), 40),
        chapter: Math.min(Math.max(Number(verse.chapter) || 1, 1), 150),
        verse: Math.min(Math.max(Number(verse.verse) || 1, 1), 176),
        text: sanitizeQuery(String(verse.text), 2000),
        translation: 'kjv',
        reference: cleanRef,
      }))

    await saveVerses(validVerses)

    // Log structured event for analytics taxonomy without holding the response.
    after(() => logUsageEvent('verse_displayed', { reference: cleanRef, translation: 'kjv' }))

    return NextResponse.json({ success: true })
  } catch (error) {
    logger.error('verses.save_failed', error)
    return NextResponse.json({ error: 'Failed to save verses' }, { status: 500 })
  }
}
