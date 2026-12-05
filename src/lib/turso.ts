import { createClient } from '@libsql/client'

const TURSO_DATABASE_URL = process.env.TURSO_DATABASE_URL
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN

let client: ReturnType<typeof createClient> | null = null

export function getTursoClient() {
  if (client) return client

  if (!TURSO_DATABASE_URL) {
    console.error('TURSO_DATABASE_URL is not set. Configure a Turso libsql:// database URL.')
    return null
  }

  if (TURSO_DATABASE_URL.startsWith('file:')) {
    console.error(
      'Local file databases are not supported. Set TURSO_DATABASE_URL to a libsql:// Turso database URL.'
    )
    return null
  }

  try {
    client = createClient({
      url: TURSO_DATABASE_URL,
      authToken: TURSO_AUTH_TOKEN,
    })
  } catch (error) {
    console.error('Failed to create Turso client:', error)
    return null
  }

  return client
}

export const turso = getTursoClient()

export async function initializeDatabase() {
  const db = getTursoClient()
  if (!db) {
    console.warn('Turso client not available, skipping database initialization')
    return
  }

  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS verses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        text TEXT NOT NULL,
        translation TEXT DEFAULT 'kjv',
        reference TEXT NOT NULL UNIQUE,
        displayed_at INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `)

    await db.execute(`
      CREATE TABLE IF NOT EXISTS search_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        query TEXT NOT NULL,
        result_count INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `)

    await db.execute(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        verse_id INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (verse_id) REFERENCES verses(id) ON DELETE CASCADE
      )
    `)

    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_verses_reference ON verses(reference)
    `)

    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_verses_displayed_at ON verses(displayed_at)
    `)

    await db.execute(`
      CREATE INDEX IF NOT EXISTS idx_verses_text_fts ON verses(text)
    `)

    // Prevent duplicate favorites so INSERT OR IGNORE behaves correctly
    await db.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_verse ON favorites(verse_id)
    `)

    // Feature 03 – sermons
    await db.execute(`CREATE TABLE IF NOT EXISTS sermons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT,
      series TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now'))
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS outline_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sermon_id INTEGER NOT NULL,
      parent_id INTEGER,
      position INTEGER NOT NULL,
      title TEXT,
      body TEXT,
      verse_reference TEXT,
      FOREIGN KEY (sermon_id) REFERENCES sermons(id) ON DELETE CASCADE
    )`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_outline_sermon ON outline_points(sermon_id)`)

    // Feature 04 – playlists
    await db.execute(`CREATE TABLE IF NOT EXISTS playlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      is_series INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now'))
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS playlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      playlist_id INTEGER NOT NULL,
      position INTEGER NOT NULL,
      book TEXT NOT NULL,
      chapter INTEGER NOT NULL,
      verse INTEGER NOT NULL,
      end_verse INTEGER,
      reference TEXT NOT NULL,
      text TEXT,
      FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
    )`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_playlist_items_pid ON playlist_items(playlist_id)`)

    // Feature 08 – collections & tags
    await db.execute(`CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS collection_verses (
      collection_id INTEGER,
      verse_id INTEGER,
      position INTEGER,
      PRIMARY KEY (collection_id, verse_id),
      FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
      FOREIGN KEY (verse_id) REFERENCES verses(id) ON DELETE CASCADE
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS verse_tags (
      verse_id INTEGER,
      tag_id INTEGER,
      PRIMARY KEY (verse_id, tag_id)
    )`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_collection_verses_verse ON collection_verses(verse_id)`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_verse_tags_tag ON verse_tags(tag_id)`)

    // Feature 05 – presentation sync
    await db.execute(`CREATE TABLE IF NOT EXISTS presentation_sessions (
      id TEXT PRIMARY KEY,
      pin_hash TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      last_active INTEGER DEFAULT (strftime('%s','now')),
      state_json TEXT
    )`)

    // Feature 10 – analytics events + offline meta
    await db.execute(`CREATE TABLE IF NOT EXISTS usage_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    )`)
    await db.execute(`CREATE TABLE IF NOT EXISTS offline_cache_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    )`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_search_logs_created ON search_logs(created_at)`)
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_usage_events_created ON usage_events(created_at)`)
  } catch (error) {
    console.error('Failed to initialize database:', error)
  }
}

export async function searchVersesLocally(keyword: string, limit: number = 20) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return []
    }

    const searchTerm = `%${keyword}%`

    const result = await turso.execute({
      sql: `SELECT id, book, chapter, verse, text, translation, reference, displayed_at, created_at FROM verses
            WHERE text LIKE ?
            ORDER BY displayed_at DESC
            LIMIT ?`,
      args: [searchTerm, limit],
    })

    return result.rows.map((row) => ({
      id: row.id as number,
      book: row.book as string,
      chapter: row.chapter as number,
      verse: row.verse as number,
      text: row.text as string,
      translation: row.translation as string,
      reference: row.reference as string,
      displayed_at: row.displayed_at as number | null,
      created_at: row.created_at as number,
    }))
  } catch (error) {
    console.error('Error searching verses locally:', error)
    return []
  }
}

initializeDatabase()
