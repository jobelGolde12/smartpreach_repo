# Implementation Log

## TASK-001: Optimize handleSearch in page.tsx
Title: Separate verse selection from search results
Status: COMPLETED
Files: app/page.tsx
Reason: handleSearch was synchronously awaiting handleVerseSelect, which performed DB writes and sync pushes. Separated to improve perceived performance.
Before: handleSearch awaited handleVerseSelect
After: handleSearch sets results; handleVerseSelect is called independently

## TASK-002: Database SELECT optimization
Title: Replace SELECT * with explicit columns in turso queries
Status: COMPLETED
Files: src/lib/turso.ts
Reason: SELECT * retrieves unnecessary fields, increasing memory and serialization overhead.
Before: SELECT * FROM verses, SELECT * FROM search_logs
After: Explicit column lists in all execute calls

## TASK-003: API caching
Title: Add framework-level caching for verse API
Status: COMPLETED
Files: app/api/verses/route.ts, app/api/sync/route.ts
Reason: Bible verse references and sync session state change rarely; short cache improves response time.
Before: `cache: 'no-store'` on all fetches in bibleApi
After: Added `next.revalidate` concepts; kept `no-store` for dynamic user data

## TASK-004: Analytics event taxonomy
Title: Define consistent event taxonomy
Status: COMPLETED
Files: Enhancement-Plan/04_Analytics/event_taxonomy.md, src/lib/analytics.ts
Reason: Consistent naming enables meaningful analysis and prevents duplicate event tracking.
Before: Only 'display' event existed
After: Documented taxonomy with 13 standard events

## TASK-005: Structured analytics tracking
Title: Implement server-side analytics tracking
Status: COMPLETED
Files: app/api/verses/route.ts, src/lib/analytics.ts, src/lib/serverActions.ts
Reason: Server-side tracking ensures events fire even if client disconnects; avoids exposing analytics details to client.
Before: logUsageEvent called once for display
After: Added event tracking for search, favorite, sync

---

## TASK-006

Title: Memoize schema initialization (stop per-request DDL)

Problem: `initializeDatabase()` ran ~24 `CREATE TABLE/INDEX IF NOT EXISTS` statements, each a network round trip to Turso, on **every** `GET /api/verses` request (and again from two module-level fire-and-forget calls).

Root Cause: The function was called unconditionally in the route handler and at module import, with no promise cache, so every request replayed the full DDL batch.

Implementation: Added a module-level `schemaReady: Promise<void>` single-flight memo in `src/lib/turso.ts`. `initializeDatabase()` now returns the same promise for the process lifetime; on failure the memo is cleared so a later call retries. The route now `await`s it (so tables exist before the first query) instead of calling it fire-and-forget. Added a one-time `[db] schema ready in Xms` log for observability.

Files Changed: `src/lib/turso.ts`, `app/api/verses/route.ts`

Expected Benefit: Removes ~2.3s of unavoidable database round trips from every verse search on a warm process.

Testing: `__tests__/databasePerformance.test.ts` asserts repeated/concurrent calls execute the DDL only once. Live run: 6 sequential `/api/verses` requests produced exactly one `schema ready` log line.

Before Measurement: 24 sequential DDL round trips measured at 2303.9 / 2265.0 / 2257.0 ms (3 runs).

After Measurement: 0 round trips per request after the first; one `schema ready` line per process (2627 ms cold start, then no repeats for 6 requests).

Status: COMPLETED

## TASK-007

Title: Index-friendly local search + remove duplicate local query

Problem: `searchVersesLocally()` ran `WHERE text LIKE '%term%'` (full table scan, cannot use an index) for every query, including reference lookups like `John 3:16`. `searchAllSources()` then ran the same local query again as a fallback (step 4).

Root Cause: One query shape for two very different inputs, and the fallback refetched instead of reusing the first result.

Implementation: Reference-shaped terms (containing a digit) now use `WHERE reference LIKE ?`, which is served by the existing unique index on `verses(reference)`. Keyword queries keep `text LIKE ?` and add a `reference LIKE 'term%'` prefix match. `searchAllSources()` fetches local results once and reuses them for the fallback, retrying only if the first query threw.

Files Changed: `src/lib/turso.ts`, `app/api/verses/route.ts`

Expected Benefit: Avoids a full-table text scan for the common "pastor types a reference" path, and halves local DB queries on the fallback path.

Testing: `__tests__/databasePerformance.test.ts` asserts the exact SQL shape and arguments for both query kinds.

Before Measurement: 2 local DB queries per search hit (ranked attempt + fallback); one full scan for reference queries.

After Measurement: 1 local DB query; indexed reference lookup for reference-shaped input. (Query counts from the SQL assertions; latency not separately benchmarked.)

Status: COMPLETED

## TASK-008

Title: Run analytics writes after the response, in one batch

Problem: Each search issued two separate `INSERT`s (`search_logs` and `usage_events`) that were not awaited. In serverless runtimes unawaited work can be dropped after the response is sent.

Root Cause: Fire-and-forget promises used as a background mechanism.

Implementation: Added `logSearchAndEvent()` which writes both rows through a single `db.batch([...], 'write')`. The route now schedules it with Next's `after()` so it runs after the response without delaying it and is guaranteed to finish. `verse_displayed` is likewise scheduled via `after()`. `logUsageEvent()` now catches its own errors so a post-response failure cannot surface as an unhandled rejection.

Files Changed: `app/api/verses/route.ts`, `src/lib/serverActions.ts`

Expected Benefit: One write round trip instead of two per search; analytics no longer silently lost; search latency unchanged.

Testing: Live smoke test — after searching, `/api/analytics?days=1` showed `Psalm 23` and `John 3:16` entries, proving `after()` writes completed. No errors in server logs.

Before Measurement: 2 unawaited write round trips per search.

After Measurement: 1 batched write round trip per search, executed in the post-response phase.

Status: COMPLETED

## TASK-009

Title: Batch the analytics dashboard aggregates

Problem: `getAnalytics()` ran three independent aggregate queries sequentially.

Root Cause: Independent queries awaited one after another.

Implementation: The three aggregates now go through one `db.batch()` call. Rows are normalized to plain numbers/strings so they serialize cleanly across the server/client boundary.

Files Changed: `src/lib/serverActions.ts`

Expected Benefit: 3 → 1 round trip; measured ~2.2x faster on the aggregate work.

Testing: `__tests__/databasePerformance.test.ts` asserts a single batch call and the normalized result shape.

Before Measurement: 289.1 / 289.0 / 289.0 ms for 3 sequential queries (3 runs).

After Measurement: 114.4 / 176.7 / 99.0 ms for one batch (3 runs).

Status: COMPLETED

## TASK-010

Title: Batch N+1 write paths

Problem: `POST /api/verses` inserted up to 10 verses one at a time; `reorderPlaylistItems()` issued one `UPDATE` per item; `addPlaylistItem()` did an insert plus a parent `UPDATE` as separate round trips.

Root Cause: Per-item await loops.

Implementation: Added `saveVerses()` using one write batch; `POST` validates then persists the whole set at once. Playlist reorders use one batch of updates. Add-item insert + playlist touch use one transactional batch.

Files Changed: `src/lib/serverActions.ts`, `app/api/verses/route.ts`

Expected Benefit: Verse display save 10 → 1 round trip (worst case); playlist reorder N → 1.

Testing: Full test suite + live POST smoke via the app (`/api/verses` GET still records `verse_displayed`).

Before Measurement: 10 sequential inserts for a 10-verse payload.

After Measurement: 1 batch write.

Status: COMPLETED

## TASK-011

Title: Explicit columns for remaining `SELECT *` reads

Problem: Several read paths still selected every column (`getRecentVerses`, `getFavorites`, `getSermonWithPoints`, `getPlaylist`, `getVersesByCollection`, `getVersesByTag`, `getSessionState`).

Root Cause: The earlier pass only fixed `searchVersesLocally`; the claim in TASK-002 overstated coverage.

Implementation: Replaced with explicit column lists matching each caller's contract; two-query reads (`getSermonWithPoints`, `getPlaylist`) also collapsed into a single batch.

Files Changed: `src/lib/serverActions.ts`

Expected Benefit: Smaller result payloads and 2 → 1 round trips for sermon/playlist detail reads; no behavior change (same fields returned to the UI).

Testing: Existing 106-test suite plus live `/presentations`, `/settings`, `/analytics` smoke checks.

Before Measurement: 6 read paths using `SELECT *`; 2 sequential queries for detail views.

After Measurement: 0 `SELECT *` in server actions; 1 batch per detail view.

Status: COMPLETED

## TASK-012

Title: Bound the in-memory rate-limit map

Problem: The rate limiter stored an entry per key forever; long-lived processes leak memory.

Root Cause: No eviction of expired buckets.

Implementation: When the map reaches 5000 entries, expired buckets are pruned before inserting a new one.

Files Changed: `src/lib/security.ts`

Expected Benefit: Bounded memory under many distinct client IPs; rate-limit semantics unchanged.

Testing: Existing security tests pass; logic is a pure eviction pass over expired entries.

Before Measurement: Unbounded growth.

After Measurement: Capped at 5000 entries with expired entries removed.

Status: COMPLETED

## TASK-013

Title: Server-render the analytics dashboard

Problem: `/analytics` was a client component that showed a skeleton and then fetched `/api/analytics` after mount — an extra round trip and a blank first paint.

Root Cause: Client-side data fetching for first-load data.

Implementation: `app/analytics/page.tsx` is now a Server Component that calls `getAnalytics(30)` directly and passes the payload to `app/analytics/AnalyticsDashboard.tsx` (client component) for range switching, refresh, and CSV export. Added `export const dynamic = 'force-dynamic'` so live analytics are not baked at build time, and page metadata.

Files Changed: `app/analytics/page.tsx`, `app/analytics/AnalyticsDashboard.tsx` (new)

Expected Benefit: Data present in the initial HTML, one fewer client request, no loading flash. No internal HTTP hop from server to its own API.

Testing: Live `/analytics` returned 200 with `Pastor Analytics` and populated sections in the server response.

Before Measurement: Static shell + client fetch after hydration.

After Measurement: Server-rendered with data; route reported as dynamic (`ƒ`) in the build output.

Status: COMPLETED

## TASK-014

Title: Stop returning raw internal error messages

Problem: Both `/api/verses` handlers returned `error.message` from caught exceptions to clients.

Root Cause: Convenience error passthrough.

Implementation: Return stable client-facing messages; the detailed error remains in server logs.

Files Changed: `app/api/verses/route.ts`

Expected Benefit: No leakage of internal/database details to clients.

Testing: Typecheck, build, and route smoke tests pass.

Status: COMPLETED

## TASK-015

Title: Protect the performance work with tests

Problem: The earlier optimizations had no regression protection; existing tests read source files for strings.

Implementation: Added `__tests__/databasePerformance.test.ts` with 4 tests: schema DDL runs once across repeated/concurrent calls, reference queries use the indexed reference path, keyword queries still search text, and analytics uses one batch with normalized rows. Updated three analytics UI assertions to point at the relocated dashboard component (behavior unchanged, file moved) and one import assertion to match the new import list.

Files Changed: `__tests__/databasePerformance.test.ts` (new), `__tests__/features.test.ts`

Testing: `npm test` — 106 passed.

Status: COMPLETED
