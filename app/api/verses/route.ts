import { NextRequest, NextResponse } from 'next/server'
import { fetchVerse, searchByKeyword, BibleVerse } from '@/lib/bibleApi'
import { saveVerse, logSearch } from '@/lib/serverActions'
import { searchVersesLocally } from '@/lib/turso'
import { initializeDatabase } from '@/lib/turso'
import { sanitizeQuery, isValidVerseQuery, rateLimit, clientIpFromHeaders } from '@/lib/security'

async function searchAllSources(query: string): Promise<BibleVerse[]> {
  let results: BibleVerse[] = []

  try {
    results = await searchByKeyword(query)
    if (results.length > 0) {
      return results
    }
  } catch (error) {
    console.log('Search by keyword failed:', error)
  }

  try {
    results = await fetchVerse(query)
    if (results.length > 0) {
      return results
    }
  } catch (error) {
    console.log('Fetch verse failed:', error)
  }

  try {
    const localResults = await searchVersesLocally(query)
    if (localResults.length > 0) {
      return localResults.map(v => ({
        book_name: v.book,
        book_id: '',
        chapter: v.chapter,
        verse: v.verse,
        text: v.text,
        reference: v.reference,
      }))
    }
  } catch (error) {
    console.log('Local search failed:', error)
  }

  return results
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

  try {
    const verses = await searchAllSources(query)

    // Fire-and-forget analytics; never await
    logSearch(query, verses.length).catch((err) => {
      console.error('Failed to log search:', err)
    })

    return NextResponse.json({ verses, reference: query }, { headers: { 'X-RateLimit-Remaining': String(rl.remaining) } })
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

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save verses' },
      { status: 500 }
    )
  }
}
