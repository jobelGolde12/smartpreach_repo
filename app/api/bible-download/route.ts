import { NextRequest, NextResponse } from 'next/server'
import { BIBLE_BOOKS } from '@/lib/bibleData'
import { sanitizeQuery } from '@/lib/security'
import { logger } from '@/lib/logger'

/**
 * Feature 01: Batch Bible Download
 * Fetches Bible text book-by-book from bible-api.com for offline caching.
 * Supports query params: translation, startBook, endBook, chunk (book range per request)
 *
 * Chapters within a request are fetched concurrently (bounded pool) instead of
 * one by one, which is the dominant cost of a full offline download.
 */

/** Stop early instead of grinding through every chapter when the upstream is down. */
const MAX_CONSECUTIVE_FAILURES = 4

/** Concurrent upstream chapter requests per download request. */
const CHAPTER_CONCURRENCY = 6

const CHAPTER_TIMEOUT_MS = 8000

interface DownloadedVerse {
  reference: string
  book: string
  chapter: number
  verse: number
  text: string
  testament: string
}

type ChapterResult =
  | { ok: true; verses: DownloadedVerse[] }
  | { ok: false; error: string }

async function fetchChapter(book: (typeof BIBLE_BOOKS)[number], chapter: number, translation: string): Promise<ChapterResult> {
  try {
    const url = `https://bible-api.com/${encodeURIComponent(`${book.name} ${chapter}`)}?translation=${translation}`
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(CHAPTER_TIMEOUT_MS) })
    if (!res.ok) {
      return { ok: false, error: `${book.name} ${chapter}: HTTP ${res.status}` }
    }

    const data = await res.json()
    const verses: DownloadedVerse[] = []
    if (data.verses && Array.isArray(data.verses)) {
      for (const v of data.verses) {
        verses.push({
          reference: `${book.name} ${chapter}:${v.verse}`,
          book: book.name,
          chapter,
          verse: v.verse,
          text: String(v.text ?? '').trim(),
          testament: book.testament,
        })
      }
    }
    return { ok: true, verses }
  } catch (e) {
    return { ok: false, error: `${book.name} ${chapter}: ${(e as Error).message}` }
  }
}

export async function GET(request: NextRequest) {
  const done = logger.timer('bible_download.request')
  const sp = request.nextUrl.searchParams
  const translation = sanitizeQuery(String(sp.get('translation') || 'kjv'), 10) || 'kjv'
  const chunkSize = Math.min(Math.max(Number(sp.get('chunk')) || 5, 1), 10)
  const startIdx = Math.max(Number(sp.get('start')) || 0, 0)
  const endIdx = Math.min(Number(sp.get('end')) || BIBLE_BOOKS.length - 1, BIBLE_BOOKS.length - 1)

  const books: typeof BIBLE_BOOKS = BIBLE_BOOKS.slice(startIdx, Math.min(endIdx + 1, startIdx + chunkSize))
  const verses: DownloadedVerse[] = []
  const errors: string[] = []
  let consecutiveFailures = 0
  let unreachable = false

  for (const book of books) {
    if (unreachable) break

    // Results are stored by chapter index so output order stays canonical even
    // though the requests complete out of order.
    const chapterNumbers = Array.from({ length: book.chapters }, (_, i) => i + 1)
    const results: Array<ChapterResult | undefined> = new Array(book.chapters)
    let nextChapter = 0

    const worker = async () => {
      while (!unreachable) {
        const index = nextChapter++
        if (index >= chapterNumbers.length) return

        const result = await fetchChapter(book, chapterNumbers[index], translation)
        results[index] = result

        if (result.ok) {
          consecutiveFailures = 0
        } else {
          errors.push(result.error)
          consecutiveFailures += 1
          if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
            unreachable = true
            return
          }
        }
      }
    }

    await Promise.all(
      Array.from({ length: Math.min(CHAPTER_CONCURRENCY, chapterNumbers.length) }, worker)
    )

    for (const result of results) {
      if (result?.ok) verses.push(...result.verses)
    }
  }

  done('ok', {
    translation,
    books: books.map((b) => b.name),
    verses: verses.length,
    chapterErrors: errors.length,
    unreachable,
  })

  return NextResponse.json({
    verses,
    count: verses.length,
    books: books.map(b => b.name),
    errors: errors.length > 0 ? errors : undefined,
    error: unreachable
      ? 'The Bible text service is not responding. Check your connection and try again.'
      : undefined,
    nextStart: startIdx + chunkSize < BIBLE_BOOKS.length ? startIdx + chunkSize : null,
    total: BIBLE_BOOKS.length,
  })
}
