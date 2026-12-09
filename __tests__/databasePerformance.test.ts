import { describe, it, expect, beforeEach, vi } from 'vitest'

/**
 * These tests protect the data-access performance work:
 *  - schema DDL must run once per process, not once per request
 *  - reference-shaped queries must use the indexed reference column
 *  - analytics aggregates must go out as one batch round trip
 */

const { execute, batch } = vi.hoisted(() => ({
  execute: vi.fn(),
  batch: vi.fn(),
}))

vi.mock('@libsql/client', () => ({
  createClient: () => ({ execute, batch }),
}))

beforeEach(() => {
  vi.resetModules()
  execute.mockReset()
  batch.mockReset()
  execute.mockImplementation(async () => ({ rows: [], lastInsertRowid: 0 }))
  batch.mockImplementation(async (statements: unknown[]) =>
    statements.map(() => ({ rows: [], lastInsertRowid: 0 }))
  )
  process.env.TURSO_DATABASE_URL = 'libsql://test-db.turso.io'
  process.env.TURSO_AUTH_TOKEN = 'test-token'
})

async function loadTurso() {
  return import('../src/lib/turso')
}

describe('database schema initialization', () => {
  it('runs the DDL only once across repeated and concurrent calls', async () => {
    const { initializeDatabase } = await loadTurso()

    await initializeDatabase()
    const afterFirstCall = execute.mock.calls.length
    expect(afterFirstCall).toBeGreaterThan(10)

    await Promise.all([initializeDatabase(), initializeDatabase(), initializeDatabase()])
    await initializeDatabase()

    expect(execute.mock.calls.length).toBe(afterFirstCall)
  })

  it('creates the FTS5 index and its sync triggers', async () => {
    const { initializeDatabase } = await loadTurso()
    await initializeDatabase()

    const sql = execute.mock.calls.map((call) => String(call[0])).join('\n')
    expect(sql).toContain('CREATE VIRTUAL TABLE IF NOT EXISTS verses_fts USING fts5')
    expect(sql).toContain('verses_fts_ai')
    expect(sql).toContain('verses_fts_ad')
    expect(sql).toContain('verses_fts_au')
  })
})

describe('local verse search query shape', () => {
  it('uses the indexed reference column for reference-shaped queries', async () => {
    const { initializeDatabase, searchVersesLocally } = await loadTurso()
    await initializeDatabase()

    await searchVersesLocally('John 3:16')

    const statement = execute.mock.calls.at(-1)![0] as { sql: string; args: unknown[] }
    expect(statement.sql).toContain('WHERE reference LIKE ?')
    expect(statement.sql).not.toContain('text LIKE')
    expect(statement.args).toEqual(['John 3:16', 20])
  })

  it('uses the FTS5 index for keyword queries', async () => {
    const { initializeDatabase, searchVersesLocally } = await loadTurso()
    await initializeDatabase()

    execute.mockImplementation(async (statement: { sql: string } | string) => {
      const sql = typeof statement === 'string' ? statement : statement.sql
      return {
        rows: sql.includes('verses_fts MATCH')
          ? [{
              id: 1,
              book: 'John',
              chapter: 3,
              verse: 16,
              text: 'For God so loved the world',
              translation: 'kjv',
              reference: 'John 3:16',
              displayed_at: null,
              created_at: 1,
            }]
          : [],
        lastInsertRowid: 0,
      }
    })

    const result = await searchVersesLocally('love', 5)

    const ftsCall = execute.mock.calls
      .map((call) => call[0])
      .filter((statement): statement is { sql: string; args: unknown[] } => typeof statement !== 'string')
      .find((statement) => statement.sql.includes('verses_fts MATCH'))
    expect(ftsCall).toBeDefined()
    expect(ftsCall!.sql).toContain('ORDER BY f.rank')
    expect(ftsCall!.args).toEqual(['"love"*', 5])
    const usedLike = execute.mock.calls
      .map((call) => call[0])
      .some((statement) => typeof statement !== 'string' && statement.sql.includes('text LIKE'))
    expect(usedLike).toBe(false)
    expect(result[0].reference).toBe('John 3:16')
  })

  it('falls back to LIKE when the index has no match', async () => {
    const { initializeDatabase, searchVersesLocally } = await loadTurso()
    await initializeDatabase()

    await searchVersesLocally('love')

    const statement = execute.mock.calls.at(-1)![0] as { sql: string; args: unknown[] }
    expect(statement.sql).toContain('text LIKE ?')
    expect(statement.args).toEqual(['%love%', 'love%', 20])
  })
})

describe('analytics aggregation', () => {
  it('issues one batch instead of three sequential queries', async () => {
    const { initializeDatabase } = await loadTurso()
    await initializeDatabase()

    batch.mockResolvedValueOnce([
      { rows: [{ reference: 'John 3:16', book: 'John', chapter: 3, verse: 16, cnt: 4, last: 100 }] },
      { rows: [{ query: 'love', cnt: 2, last: 90 }] },
      { rows: [{ book: 'John', cnt: 4 }] },
    ])

    const { getAnalytics } = await import('../src/lib/serverActions')
    const result = await getAnalytics(30)

    expect(batch).toHaveBeenCalledTimes(1)
    expect(result.topVerses).toEqual([
      { reference: 'John 3:16', book: 'John', chapter: 3, verse: 16, cnt: 4, last: 100 },
    ])
    expect(result.topQueries).toEqual([{ query: 'love', cnt: 2, last: 90 }])
    expect(result.byBook).toEqual([{ book: 'John', cnt: 4 }])
  })
})
