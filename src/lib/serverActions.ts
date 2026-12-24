'use server'

import { initializeDatabase, getTursoClient } from './turso'

// Ensure database is initialized before any operations
initializeDatabase()

export interface Verse {
  id: number
  book: string
  chapter: number
  verse: number
  text: string
  translation: string
  reference: string
  displayed_at: number | null
  created_at: number
}

export async function saveVerse(verse: Omit<Verse, 'id' | 'displayed_at' | 'created_at'>) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return { success: false, error: 'Database not available' }
    }

    await turso.execute({
      sql: `INSERT INTO verses (book, chapter, verse, text, translation, reference)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(reference) DO UPDATE SET
              displayed_at = strftime('%s', 'now')`,
      args: [verse.book, verse.chapter, verse.verse, verse.text, verse.translation, verse.reference],
    })

    return { success: true }
  } catch (error) {
    console.error('Error saving verse:', error)
    return { success: false, error: 'Failed to save verse' }
  }
}

/** Persist several verses in a single write batch (one round trip). */
export async function saveVerses(verses: Array<Omit<Verse, 'id' | 'displayed_at' | 'created_at'>>) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return { success: false, error: 'Database not available' }
    }
    if (verses.length === 0) return { success: true }

    await turso.batch(
      verses.map((verse) => ({
        sql: `INSERT INTO verses (book, chapter, verse, text, translation, reference)
              VALUES (?, ?, ?, ?, ?, ?)
              ON CONFLICT(reference) DO UPDATE SET
                displayed_at = strftime('%s', 'now')`,
        args: [verse.book, verse.chapter, verse.verse, verse.text, verse.translation, verse.reference],
      })),
      'write'
    )

    return { success: true }
  } catch (error) {
    console.error('Error saving verses:', error)
    return { success: false, error: 'Failed to save verses' }
  }
}

export async function getRecentVerses(limit: number = 10): Promise<Verse[]> {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return []
    }

    const result = await turso.execute({
      sql: `SELECT id, book, chapter, verse, text, translation, reference, displayed_at, created_at FROM verses
            WHERE displayed_at IS NOT NULL
            ORDER BY displayed_at DESC
            LIMIT ?`,
      args: [limit],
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
    console.error('Error fetching recent verses:', error)
    return []
  }
}

export async function getFavorites(): Promise<Verse[]> {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return []
    }

    const result = await turso.execute({
      sql: `SELECT v.id, v.book, v.chapter, v.verse, v.text, v.translation, v.reference, v.displayed_at, v.created_at
            FROM verses v
            INNER JOIN favorites f ON v.id = f.verse_id
            ORDER BY f.created_at DESC`,
      args: [],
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
    console.error('Error fetching favorites:', error)
    return []
  }
}

export async function findVerseIdByReference(reference: string): Promise<number | null> {
  try {
    const turso = getTursoClient()
    if (!turso) return null
    const result = await turso.execute({
      sql: `SELECT id FROM verses WHERE reference = ?`,
      args: [reference],
    })
    if (result.rows.length > 0) {
      return result.rows[0].id as number
    }
    return null
  } catch (error) {
    console.error('Error finding verse id:', error)
    return null
  }
}

export async function addToFavorites(verseId: number) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return { success: false, error: 'Database not available' }
    }

    await turso.execute({
      sql: `INSERT OR IGNORE INTO favorites (verse_id) VALUES (?)`,
      args: [verseId],
    })

    return { success: true }
  } catch (error) {
    console.error('Error adding to favorites:', error)
    return { success: false, error: 'Failed to add to favorites' }
  }
}

export async function removeFromFavorites(verseId: number) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return { success: false, error: 'Database not available' }
    }

    await turso.execute({
      sql: `DELETE FROM favorites WHERE verse_id = ?`,
      args: [verseId],
    })

    return { success: true }
  } catch (error) {
    console.error('Error removing from favorites:', error)
    return { success: false, error: 'Failed to remove from favorites' }
  }
}

/**
 * Record a search and its structured event in one round trip.
 * Both tables are write-only feed for the analytics dashboard.
 */
export async function logSearchAndEvent(query: string, resultCount: number, properties?: Record<string, unknown>) {
  try {
    const db = getTursoClient()
    if (!db) return

    await db.batch(
      [
        {
          sql: `INSERT INTO search_logs (query, result_count) VALUES (?, ?)`,
          args: [query, resultCount],
        },
        {
          sql: `INSERT INTO usage_events (event_type,payload) VALUES (?,?)`,
          args: ['search_performed', properties ? JSON.stringify(properties) : null],
        },
      ],
      'write'
    )
  } catch (error) {
    console.error('Error logging search:', error)
  }
}

export async function logSearch(query: string, resultCount: number) {
  try {
    const turso = getTursoClient()
    if (!turso) {
      return
    }

    await turso.execute({
      sql: `INSERT INTO search_logs (query, result_count) VALUES (?, ?)`,
      args: [query, resultCount],
    })
  } catch (error) {
    console.error('Error logging search:', error)
  }
}

// ── Feature 03: Sermon outlines ──
export async function createSermon(title: string, date?: string, series?: string) {
  const db = getTursoClient(); if (!db) return { success: false }
  const r = await db.execute({ sql: `INSERT INTO sermons (title,date,series) VALUES (?,?,?)`, args: [title, date || null, series || null] })
  return { success: true, id: Number(r.lastInsertRowid) }
}
export async function createSermonWithPoints(
  title: string,
  points: Array<{ title?: string; body?: string; verse_reference?: string }>,
  date?: string,
  series?: string
) {
  const db = getTursoClient(); if (!db) return { success: false }
  try {
    const r = await db.execute({
      sql: `INSERT INTO sermons (title,date,series) VALUES (?,?,?)`,
      args: [title, date || null, series || null],
    })
    const sermonId = Number(r.lastInsertRowid)
    if (points.length > 0) {
      await db.batch(
        points.map((p, i) => ({
          sql: `INSERT INTO outline_points (sermon_id,parent_id,position,title,body,verse_reference) VALUES (?,?,?,?,?,?)`,
          args: [sermonId, null, i, p.title || null, p.body || null, p.verse_reference || null],
        })),
        'write'
      )
    }
    return { success: true, id: sermonId }
  } catch (error) {
    console.error('Error creating sermon with points:', error)
    return { success: false }
  }
}
export async function listSermons() {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT * FROM sermons ORDER BY updated_at DESC`, args: [] })
  return r.rows.map(row => ({ ...row })) as unknown as { id: number; title: string; date: string | null; series: string | null }[]
}
export async function getSermonWithPoints(id: number) {
  const db = getTursoClient(); if (!db) return null
  // Independent queries — one batch round trip instead of two sequential ones.
  const [s, p] = await db.batch([
    { sql: `SELECT id, title, date, series, created_at, updated_at FROM sermons WHERE id=?`, args: [id] },
    { sql: `SELECT id, sermon_id, parent_id, position, title, body, verse_reference FROM outline_points WHERE sermon_id=? ORDER BY position ASC`, args: [id] },
  ])
  if (!s.rows.length) return null
  return {
    sermon: { ...s.rows[0] },
    points: p.rows.map(row => ({ ...row })),
  }
}
export async function upsertOutlinePoint(data: { id?: number; sermon_id: number; title?: string; body?: string; verse_reference?: string; position: number; parent_id?: number | null }) {
  const db = getTursoClient(); if (!db) return { success: false }
  if (data.id) {
    await db.execute({ sql: `UPDATE outline_points SET title=?, body=?, verse_reference=?, position=?, parent_id=? WHERE id=?`, args: [data.title||null, data.body||null, data.verse_reference||null, data.position, data.parent_id||null, data.id] })
  } else {
    await db.execute({ sql: `INSERT INTO outline_points (sermon_id,parent_id,position,title,body,verse_reference) VALUES (?,?,?,?,?,?)`, args: [data.sermon_id, data.parent_id||null, data.position, data.title||null, data.body||null, data.verse_reference||null] })
  }
  await db.execute({ sql: `UPDATE sermons SET updated_at=strftime('%s','now') WHERE id=?`, args: [data.sermon_id] })
  return { success: true }
}
export async function deleteSermon(id: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM sermons WHERE id=?`, args: [id] })
  return { success: true }
}
export async function deleteOutlinePoint(id: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM outline_points WHERE id=?`, args: [id] })
  return { success: true }
}

// ── Feature 04: Playlists ──
export async function createPlaylist(title: string, description?: string, isSeries?: boolean) {
  const db = getTursoClient(); if (!db) return { success: false }
  const r = await db.execute({ sql: `INSERT INTO playlists (title,description,is_series) VALUES (?,?,?)`, args: [title, description||null, isSeries?1:0] })
  return { success: true, id: Number(r.lastInsertRowid) }
}
export async function listPlaylists() {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT * FROM playlists ORDER BY updated_at DESC`, args: [] })
  return r.rows.map(row => ({ ...row }))
}
export async function getPlaylist(id: number) {
  const db = getTursoClient(); if (!db) return null
  const [p, items] = await db.batch([
    { sql: `SELECT id, title, description, is_series, created_at, updated_at FROM playlists WHERE id=?`, args: [id] },
    { sql: `SELECT id, playlist_id, position, book, chapter, verse, end_verse, reference, text FROM playlist_items WHERE playlist_id=? ORDER BY position ASC`, args: [id] },
  ])
  if (!p.rows.length) return null
  return {
    playlist: { ...p.rows[0] },
    items: items.rows.map(row => ({ ...row })),
  }
}
export async function addPlaylistItem(playlist_id: number, ref: string, book: string, chapter: number, verse: number, text?: string, endVerse?: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  const pos = await db.execute({ sql: `SELECT COALESCE(MAX(position),-1)+1 as nxt FROM playlist_items WHERE playlist_id=?`, args: [playlist_id] })
  const nxt = Number((pos.rows[0] as Record<string, unknown>).nxt)
  // Insert + touch parent playlist atomically in one round trip.
  await db.batch([
    { sql: `INSERT INTO playlist_items (playlist_id,position,book,chapter,verse,end_verse,reference,text) VALUES (?,?,?,?,?,?,?,?)`, args: [playlist_id, nxt, book, chapter, verse, endVerse||null, ref, text||null] },
    { sql: `UPDATE playlists SET updated_at=strftime('%s','now') WHERE id=?`, args: [playlist_id] },
  ], 'write')
  return { success: true }
}
export async function removePlaylistItem(itemId: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM playlist_items WHERE id=?`, args: [itemId] })
  return { success: true }
}
export async function deletePlaylist(id: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM playlists WHERE id=?`, args: [id] })
  return { success: true }
}
export async function reorderPlaylistItems(playlistId: number, orderedIds: number[]) {
  const db = getTursoClient(); if (!db) return { success: false }
  if (orderedIds.length === 0) return { success: true }
  // N updates in one batch instead of N sequential round trips.
  await db.batch(
    orderedIds.map((id, i) => ({
      sql: `UPDATE playlist_items SET position=? WHERE id=? AND playlist_id=?`,
      args: [i, id, playlistId],
    })),
    'write'
  )
  return { success: true }
}

// ── Feature 08: Collections & Tags ──
export async function createCollection(name: string, description?: string) {
  const db = getTursoClient(); if (!db) return { success: false }
  try {
    const r = await db.execute({ sql: `INSERT INTO collections (name,description) VALUES (?,?)`, args: [name, description||null] })
    return { success: true, id: Number(r.lastInsertRowid) }
  } catch { return { success: false, error: 'Collection exists' } }
}
export async function listCollections() {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT * FROM collections ORDER BY created_at DESC`, args: [] })
  return r.rows.map(row => ({ ...row }))
}
export async function deleteCollection(id: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM collections WHERE id=?`, args: [id] })
  return { success: true }
}
export async function addVerseToCollection(collectionId: number, verseId: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `INSERT OR IGNORE INTO collection_verses (collection_id,verse_id,position) VALUES (?,?,COALESCE((SELECT MAX(position)+1 FROM collection_verses WHERE collection_id=?),0))`, args: [collectionId, verseId, collectionId] })
  return { success: true }
}
export async function removeVerseFromCollection(collectionId: number, verseId: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM collection_verses WHERE collection_id=? AND verse_id=?`, args: [collectionId, verseId] })
  return { success: true }
}
export async function getVersesByCollection(collectionId: number) {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT v.id, v.book, v.chapter, v.verse, v.text, v.translation, v.reference, v.displayed_at, v.created_at FROM verses v JOIN collection_verses cv ON v.id=cv.verse_id WHERE cv.collection_id=? ORDER BY cv.position`, args: [collectionId] })
  return r.rows.map(row => ({ ...row }))
}
export async function ensureTag(name: string) {
  const db = getTursoClient(); if (!db) return null
  await db.execute({ sql: `INSERT OR IGNORE INTO tags (name) VALUES (?)`, args: [name.toLowerCase().trim()] })
  const r = await db.execute({ sql: `SELECT id FROM tags WHERE name=?`, args: [name.toLowerCase().trim()] })
  return r.rows[0]?.id as number
}
export async function tagVerse(verseId: number, tagName: string) {
  const tagId = await ensureTag(tagName); if (!tagId) return { success: false }
  const db = getTursoClient()!
  await db.execute({ sql: `INSERT OR IGNORE INTO verse_tags (verse_id,tag_id) VALUES (?,?)`, args: [verseId, tagId] })
  return { success: true }
}
export async function untagVerse(verseId: number, tagId: number) {
  const db = getTursoClient(); if (!db) return { success: false }
  await db.execute({ sql: `DELETE FROM verse_tags WHERE verse_id=? AND tag_id=?`, args: [verseId, tagId] })
  return { success: true }
}
export async function getVerseTags(verseId: number) {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT t.* FROM tags t JOIN verse_tags vt ON t.id=vt.tag_id WHERE vt.verse_id=?`, args: [verseId] })
  return r.rows.map(row => ({ ...row }))
}
export async function getVersesByTag(tagName: string) {
  const db = getTursoClient(); if (!db) return []
  const r = await db.execute({ sql: `SELECT v.id, v.book, v.chapter, v.verse, v.text, v.translation, v.reference, v.displayed_at, v.created_at FROM verses v JOIN verse_tags vt ON v.id=vt.verse_id JOIN tags t ON t.id=vt.tag_id WHERE t.name=?`, args: [tagName.toLowerCase().trim()] })
  return r.rows.map(row => ({ ...row }))
}

// ── Feature 10: Analytics ──
export async function getAnalytics(sinceDays: number = 30) {
  const db = getTursoClient(); if (!db) return { topVerses: [], topQueries: [], byBook: [] }
  const since = Math.floor(Date.now()/1000) - sinceDays*86400
  // Three independent aggregates: one batch round trip instead of three.
  const [top, queries, byBook] = await db.batch([
    { sql: `SELECT reference, book, chapter, verse, count(*) as cnt, max(displayed_at) as last FROM verses WHERE displayed_at>=? GROUP BY reference ORDER BY cnt DESC LIMIT 10`, args: [since] },
    { sql: `SELECT query, count(*) as cnt, max(created_at) as last FROM search_logs WHERE created_at>=? GROUP BY query ORDER BY cnt DESC LIMIT 10`, args: [since] },
    { sql: `SELECT book, count(*) as cnt FROM verses WHERE displayed_at>=? GROUP BY book ORDER BY cnt DESC LIMIT 12`, args: [since] },
  ])
  // Normalize libSQL Row objects into plain serializable records so the result
  // can cross the server/client boundary (and JSON responses stay stable).
  return {
    topVerses: top.rows.map((r) => ({
      reference: String(r.reference),
      book: String(r.book),
      chapter: Number(r.chapter),
      verse: Number(r.verse),
      cnt: Number(r.cnt),
      last: Number(r.last),
    })),
    topQueries: queries.rows.map((r) => ({
      query: String(r.query),
      cnt: Number(r.cnt),
      last: Number(r.last),
    })),
    byBook: byBook.rows.map((r) => ({ book: String(r.book), cnt: Number(r.cnt) })),
  }
}
export async function logUsageEvent(eventType: string, payload?: Record<string, unknown>) {
  const db = getTursoClient(); if (!db) return
  try {
    await db.execute({ sql: `INSERT INTO usage_events (event_type,payload) VALUES (?,?)`, args: [eventType, payload?JSON.stringify(payload):null] })
  } catch (error) {
    // Analytics must never break a user-facing operation.
    console.error('Failed to log usage event:', error)
  }
}

// ── Feature 05: Presentation sync helpers ──
export async function createPresentationSession(pin?: string) {
  const db = getTursoClient(); if (!db) return null
  const id = Math.random().toString(36).slice(2,6).toUpperCase()
  await db.execute({ sql: `INSERT INTO presentation_sessions (id,pin_hash,state_json) VALUES (?,?,?)`, args: [id, pin||null, JSON.stringify({})] })
  return id
}
export async function getSessionState(id: string) {
  const db = getTursoClient(); if (!db) return null
  const r = await db.execute({ sql: `SELECT id, pin_hash, created_at, last_active, state_json FROM presentation_sessions WHERE id=?`, args: [id] })
  return r.rows[0] || null
}
export async function updateSessionState(id: string, state: Record<string, unknown>) {
  const db = getTursoClient(); if (!db) return { success:false }
  await db.execute({ sql: `UPDATE presentation_sessions SET state_json=?, last_active=strftime('%s','now') WHERE id=?`, args: [JSON.stringify(state), id] })
  return { success:true }
}
