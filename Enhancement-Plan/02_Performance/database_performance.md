# Database Performance

## Technology and access pattern

- Turso (libSQL/SQLite) via `@libsql/client`; every statement is a network round trip from the Next.js server.
- A single lazily-created client is cached in `src/lib/turso.ts`.
- All access is parameterized; schema is created with idempotent `CREATE ... IF NOT EXISTS`.

## Findings

| # | Finding | Severity | Evidence |
| - | ------- | -------- | -------- |
| 1 | `initializeDatabase()` executed ~24 DDL statements on every `GET /api/verses` | Critical | Temp benchmark: 2303.9 / 2265.0 / 2257.0 ms per call |
| 2 | Local search used `LIKE '%term%'` on `text` for all inputs, forfeiting the reference index | High | `searchVersesLocally` |
| 3 | `searchAllSources()` ran the local query twice (ranked attempt + fallback) | Medium | Route step 1 vs step 4 |
| 4 | `getAnalytics()` ran 3 aggregates sequentially | Medium | 289 ms vs 130 ms measured |
| 5 | `SELECT *` on 6 further read paths | Low/Medium | `getRecentVerses`, `getFavorites`, `getSermonWithPoints`, `getPlaylist`, `getVersesByCollection`, `getVersesByTag`, `getSessionState` |
| 6 | Per-item write loops (verse payloads, playlist reorder) | Medium | `POST /api/verses`, `reorderPlaylistItems` |

## Changes applied

- Schema initialization memoized (single-flight promise, retried after failure).
- Reference-shaped queries use `reference LIKE ?` on the unique index; keyword queries keep `text LIKE ?` plus a reference-prefix match.
- Independent reads batched with `db.batch()`; writes batched with `mode: 'write'`.
- Explicit column lists replace `SELECT *`.

## Indexes

No new indexes were required. The schema already had `idx_verses_reference` (unique), `idx_verses_displayed_at`, `idx_search_logs_created`, `idx_usage_events_created`, `idx_collection_verses_verse`, `idx_verse_tags_tag`, `idx_playlist_items_pid`, `idx_outline_sermon`. The reference index is now actually exercised.

## Remaining limitations

- Keyword search (`text LIKE '%…%'`) still scans the verses table. Bounded by `LIMIT 20/50`, acceptable at current data volume, not at large scale. FTS5 is the natural next step.
- No pagination on `getFavorites()` / collection queries; they are bounded in practice by small per-deployment data.
- Rate limiting and caching are per-instance; Turso itself handles durability.
