import { NextRequest, NextResponse } from 'next/server'
import { BIBLE_BOOKS } from '@/lib/bibleData'
import { sanitizeQuery } from '@/lib/security'

/**
 * Feature 01: Batch Bible Download
 * Fetches Bible text book-by-book from bible-api.com for offline caching.
 * Supports query params: translation, startBook, endBook, chunk (book range per request)
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const translation = sanitizeQuery(String(sp.get('translation') || 'kjv'), 10) || 'kjv'
  const chunkSize = Math.min(Math.max(Number(sp.get('chunk')) || 5, 1), 10)
  const startIdx = Math.max(Number(sp.get('start')) || 0, 0)
  const endIdx = Math.min(Number(sp.get('end')) || BIBLE_BOOKS.length - 1, BIBLE_BOOKS.length - 1)

  const books: typeof BIBLE_BOOKS = BIBLE_BOOKS.slice(startIdx, Math.min(endIdx + 1, startIdx + chunkSize))
  const verses: Array<{ reference: string; book: string; chapter: number; verse: number; text: string; testament: string }> = []
  const errors: string[] = []

  for (const book of books) {
    for (let ch = 1; ch <= book.chapters; ch++) {
      try {
        const url = `https://bible-api.com/${encodeURIComponent(`${book.name} ${ch}`)}?translation=${translation}`
        const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
        if (!res.ok) {
          errors.push(`${book.name} ${ch}: HTTP ${res.status}`)
          continue
        }
        const data = await res.json()
        if (data.verses && Array.isArray(data.verses)) {
          for (const v of data.verses) {
            verses.push({
              reference: `${book.name} ${ch}:${v.verse}`,
              book: book.name,
              chapter: ch,
              verse: v.verse,
              text: v.text.trim(),
              testament: book.testament,
            })
          }
        }
        // Small delay to be kind to the API
        await new Promise(r => setTimeout(r, 50))
      } catch (e) {
        errors.push(`${book.name} ${ch}: ${(e as Error).message}`)
      }
    }
  }

  return NextResponse.json({
    verses,
    count: verses.length,
    books: books.map(b => b.name),
    errors: errors.length > 0 ? errors : undefined,
    nextStart: startIdx + chunkSize < BIBLE_BOOKS.length ? startIdx + chunkSize : null,
    total: BIBLE_BOOKS.length,
  })
}
