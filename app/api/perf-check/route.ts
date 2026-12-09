import { NextResponse } from 'next/server'
import { getTursoClient, initializeDatabase } from '@/lib/turso'
import { BIBLE_BOOKS } from '@/lib/bibleData'

export const dynamic = 'force-dynamic'

async function medians(fn: () => Promise<unknown>, runs: number) {
  const samples: number[] = []
  for (let i = 0; i < runs; i++) {
    const started = performance.now()
    await fn()
    samples.push(performance.now() - started)
  }
  samples.sort((a, b) => a - b)
  const median = samples[Math.floor(samples.length / 2)]
  return { median: Math.round(median * 10) / 10, runs: samples.map((s) => Math.round(s * 10) / 10) }
}

async function fetchChapter(book: string, chapter: number) {
  const res = await fetch(`https://bible-api.com/${encodeURIComponent(`${book} ${chapter}`)}?translation=kjv`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  return res.ok
}

export async function GET(request: Request) {
  await initializeDatabase()
  const db = getTursoClient()
  if (!db) return NextResponse.json({ error: 'no db' }, { status: 503 })

  const sp = new URL(request.url).searchParams
  const term = sp.get('term') || 'love'

  const countRow = await db.execute({ sql: `SELECT count(*) as n FROM verses`, args: [] })
  const rows = Number(countRow.rows[0].n)

  const like = await medians(
    () => db.execute({ sql: `SELECT id FROM verses WHERE text LIKE ? OR reference LIKE ? ORDER BY displayed_at DESC LIMIT 50`, args: [`%${term}%`, `${term}%`] }),
    7
  )
  const fts = await medians(
    () => db.execute({ sql: `SELECT rowid FROM verses_fts WHERE verses_fts MATCH ? ORDER BY rank LIMIT 50`, args: [`"${term}"*`] }),
    7
  )

  let triggers: Record<string, unknown> | null = null
  if (sp.get('triggers') === '1') {
    const reference = `PerfCheck ${Date.now()}:1`
    await db.execute({
      sql: `INSERT INTO verses (book, chapter, verse, text, translation, reference) VALUES (?,?,?,?,?,?)`,
      args: ['PerfCheck', 1, 1, 'zzqfts token for trigger verification', 'kjv', reference],
    })
    const hit = await db.execute({ sql: `SELECT rowid FROM verses_fts WHERE verses_fts MATCH ?`, args: ['"zzqfts"*'] })
    await db.execute({ sql: `DELETE FROM verses WHERE reference = ?`, args: [reference] })
    const afterDelete = await db.execute({ sql: `SELECT rowid FROM verses_fts WHERE verses_fts MATCH ?`, args: ['"zzqfts"*'] })
    triggers = { insertedVisible: hit.rows.length, afterDelete: afterDelete.rows.length }
  }

  let download: Record<string, unknown> | null = null
  if (sp.get('download') === '1') {
    const book = BIBLE_BOOKS[0]
    const chapters = Array.from({ length: 6 }, (_, i) => i + 1)
    const startedSequential = performance.now()
    for (const ch of chapters) await fetchChapter(book.name, ch)
    const sequentialMs = performance.now() - startedSequential

    const startedConcurrent = performance.now()
    await Promise.all(chapters.map((ch) => fetchChapter(book.name, ch)))
    const concurrentMs = performance.now() - startedConcurrent
    download = {
      chapters: chapters.length,
      sequentialMs: Math.round(sequentialMs),
      concurrent6Ms: Math.round(concurrentMs),
    }
  }

  return NextResponse.json({ rows, term, like, fts, download })
}
