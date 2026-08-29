# Data Flow

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. External/API search results may be POSTed to `/api/verses` → `saveVerse` upserts by `reference`, updates `displayed_at`.
2. `logSearch` inserts into `search_logs` (fire-and-forget from GET).
3. Favorites link `verse_id` to saved rows — requires verse row to exist.
4. Local keyword search: `SELECT ... WHERE text LIKE ? ORDER BY displayed_at DESC`.

No ORM; parameterized SQL via libsql client.
