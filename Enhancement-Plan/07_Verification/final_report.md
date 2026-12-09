# Final Report

## Summary

This pass focused on the highest-impact problems found in the current application rather than broad rewrites. The dominant finding was that the schema-initialization DDL ran on every verse-search request, costing about 2.3 seconds of database round trips before any useful work happened. That is now a once-per-process cost. On top of that: the hot read paths no longer use `SELECT *`, independent database reads are batched, write loops were replaced with single write batches, analytics writes moved to the post-response phase, the rate limiter is memory-bounded, and the analytics dashboard now renders its data on the server.

No business rules, search ranking behavior, UI copy, or database schema were changed.

## Logic Improvements

- Removed a duplicated local search query in `searchAllSources()`; the first result is reused by the fallback path.
- Reference-shaped searches now use the indexed `reference` column instead of a full-text `LIKE '%…%'` scan, while keyword searches keep the text search plus a reference-prefix match.
- Analytics logging is one batched write instead of two separate inserts.
- Internal exception messages are no longer returned to API clients.

## Routing Improvements

- `/analytics` is no longer a client-fetch-after-mount page: the Server Component reads the database directly, so there is no internal HTTP hop to `/api/analytics` and no loading flash.
- The route is explicitly `force-dynamic` because analytics are live operational data; other routes keep their existing rendering strategy (`/`, `/settings`, `/presentations` remain static).

## Analytics Improvements

- Search events (`search_logs` + `usage_events.search_performed`) are now written atomically in one batch.
- Writes are scheduled with Next's `after()`, so they complete after the response is sent instead of being silently dropped in a serverless runtime.
- `logUsageEvent()` cannot throw into a user-facing path.
- Analytics data shapes are normalized to plain numbers/strings, making them safe for both JSON responses and server-to-client props.
- No new personal data is collected; existing event taxonomy is unchanged.

## Database Improvements

- Schema initialization is memoized (single-flight) and no longer replayed per request.
- `SELECT *` removed from all server-action read paths with explicit column lists.
- Independent queries batched: analytics aggregates (3→1), sermon detail (2→1), playlist detail (2→1), add-playlist-item (2→1), playlist reorder (N→1), verse save (N→1).
- No schema changes, no new indexes required: the existing unique index on `verses(reference)` now actually gets used for reference queries.

## API Improvements

- `GET /api/verses`: awaits memoized schema readiness, reuses the single local query, no duplicated DB hit.
- `POST /api/verses`: validates the payload first, then persists with one write batch.
- Generic error responses; detailed errors remain server-side.
- No new endpoints; no internal API calls introduced.

## Frontend Improvements

- One fewer client fetch on `/analytics` and no skeleton-first render for that page.
- Client bundle essentially unchanged (+81 bytes): code was moved between server and client boundaries rather than removed, and no dependencies were added.

## Backend Improvements

- Server-side data access for analytics (no self-HTTP call).
- Post-response analytics work via `after()`.
- Bounded rate-limiter memory.

## Caching Improvements

- No new caching was introduced. Bible API responses keep their existing 5-minute `revalidate`. Analytics remains uncached because freshness matters more than repeat-read speed there. Nothing user-specific was cached globally.

## Reliability Improvements

- Analytics writes are guaranteed to run after the response and cannot break a search.
- Schema init retries on the next call after a failure instead of caching a broken state.
- Rate limiter no longer grows without bound.

## Security Considerations

- All modified SQL remains parameterized.
- Input sanitization and rate limiting untouched in behavior.
- Raw internal error messages removed from client responses.
- No secrets read, printed, or embedded; `.env` was never opened.
- Security headers/CSP in `next.config.ts` unchanged.
- Cache isolation preserved: nothing private is cached; shared data only.

## Measurements

Measured on this machine against the configured Turso database:

| Metric | Before | After |
| ------ | -----: | ----: |
| DDL round trips per `/api/verses` request | 24 (~2.3 s) | 0 after warm-up |
| Analytics aggregates | 3 queries (~289 ms) | 1 batch (~130 ms) |
| Local queries per search fallback | 2 | 1 |
| Search analytics writes | 2 unawaited | 1 batched, post-response |
| Verse save (10 verses) | 10 inserts | 1 batch |
| Tests | 101 | 106 |
| Build | 24.55 s | 20.18 s / 24.59 s on repeat — unchanged (noise) |

See `performance_comparison.md` for evidence and the list of metrics that could not be measured.

## Remaining Risks

- **Schema memoization assumes deploys restart the process.** A long-lived process will not pick up newly added tables/indexes at runtime. This matches normal deployment behavior but should be remembered if schema is ever changed manually against a live instance.
- **Schema init is per module graph.** Production logging showed it running once for the route bundle and once for the page bundle (two module instances), not once per process globally. Still a one-time cost, not per request.
- **`LIKE '%term%'` keyword search is still a table scan.** It is bounded by `LIMIT` and only runs for keyword searches, but it will not scale to a very large saved-verse corpus. A real FTS5 index or a keyword index would be the next step.
- **The offline Bible download route fetches chapters sequentially with a deliberate 50 ms pause.** It remains the slowest user-facing operation; parallelizing it safely requires care for upstream rate limits and was intentionally left unchanged.
- **Rate limiting is per-instance and in-memory.** It resets on restart and does not coordinate across instances.
- **No authorization layer exists.** All data in a deployment is shared. This is an existing product property, not something this pass changed.
- **Analytics page has no access control**; anyone who can reach the deployment can read usage aggregates.
- **Browser-level UI verification was not performed** (only server HTML and API responses were checked).

## Future Improvements

- Move keyword search to SQLite FTS5 (or a keyword/usage index) once the saved-verse table grows.
- Parallelize the offline Bible download with bounded concurrency and preserve the early-abort behavior.
- Add `Server-Timing`/structured request logging with a request ID for production diagnostics.
- Add pagination to analytics history once `usage_events` has meaningful volume.
- Add screenshot/browser tests for the main search → display workflow.
