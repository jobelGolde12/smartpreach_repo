import { NextRequest, NextResponse } from 'next/server'
import { fetchVerse, searchByKeyword, BibleVerse } from '@/lib/bibleApi'
import { saveVerse, logSearch } from '@/lib/serverActions'
import { searchVersesLocally } from '@/lib/turso'
import { initializeDatabase } from '@/lib/turso'
import { sanitizeQuery, isValidVerseQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'
import { logUsageEvent } from '@/lib/serverActions'
import { rankedSearch, SearchHit } from '@/lib/searchEngine'
import { BIBLE_BOOKS } from '@/lib/bibleData'

async function searchAllSources(
  query: string,
  translation: string = 'kjv',
  filters?: { testament?: 'Old' | 'New'; book?: string }
): Promise<{ verses: BibleVerse[]; fromLocal?: boolean }> {
  let results: BibleVerse[] = []

  // 1. Try local ranked search first (from IndexedDB cache)
  try {
    const localVerses = await searchVersesLocally(query, 50)
    if (localVerses.length > 0) {
      // Map to SearchHit format for ranked search
      const corpus = localVerses.map(v => {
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
          verses: hits.map(h => ({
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
    console.log('Local ranked search failed:', error)
  }

  // 2. Try keyword map
  try {
    results = await searchByKeyword(query, translation)
    if (results.length > 0) {
      return { verses: results }
    }
  } catch (error) {
    console.log('Search by keyword failed:', error)
  }

  // 3. Try direct verse reference fetch from bible-api.com
  try {
    results = await fetchVerse(query, translation)
    if (results.length > 0) {
      return { verses: results }
    }
  } catch (error) {
    console.log('Fetch verse failed:', error)
  }

  // 4. Fallback to local LIKE search
  try {
    const localResults = await searchVersesLocally(query)
    if (localResults.length > 0) {
      return {
        verses: localResults.map(v => ({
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
    console.log('Local fallback search failed:', error)
  }

  return { verses: results }
}

export async function GET(request: NextRequest) {
  initializeDatabase();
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
  try {
    const { verses, fromLocal } = await searchAllSources(query, translation, Object.keys(filters).length ? filters : undefined)

    // Structured analytics: search performed
    logUsageEvent('search_performed', { reference: query, result_count: verses.length, translation, source: fromLocal ? 'local' : 'api' }).catch((err) => {
      console.error('Failed to log search event:', err)
    })

    // Legacy search log maintained for backward compatibility
    logSearch(query, verses.length).catch((err) => {
      console.error('Failed to log search:', err)
    })

    return NextResponse.json({ verses, reference: query, translation, source: fromLocal ? 'local' : 'api' }, { headers: { 'X-RateLimit-Remaining': String(rl.remaining) } })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch verses' },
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

    for (const verse of verses) {
      // Validate each verse payload minimally to avoid injection
      if (!verse.book_name || !verse.text) continue
      await saveVerse({
        book: sanitizeQuery(String(verse.book_name), 40),
        chapter: Math.min(Math.max(Number(verse.chapter) || 1, 1), 150),
        verse: Math.min(Math.max(Number(verse.verse) || 1, 1), 176),
        text: sanitizeQuery(String(verse.text), 2000),
        translation: 'kjv',
        reference: cleanRef,
      })
    }

    // Log structured event for analytics taxonomy
    logUsageEvent('verse_displayed', { reference: cleanRef, translation: 'kjv' }).catch(() => {})

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save verses' },
      { status: 500 }
    )
  }
}
