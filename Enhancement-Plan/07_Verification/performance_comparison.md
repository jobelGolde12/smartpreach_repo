# Performance Comparison

All numbers below were measured on this machine against the configured Turso database, except where explicitly marked as not measured. No estimated values are included.

## Database round trips

| Metric | Before | After | Improvement | Evidence |
| ------ | -----: | ----: | ----------: | -------- |
| DDL round trips per `GET /api/verses` | 24 (~2.3 s) | 0 after process warm-up | ~2.3 s removed per warm request | Temp benchmark route: `ddlSequential24` = 2303.9 / 2265.0 / 2257.0 ms (3 runs). Live server logged `[db] schema ready` once, then 0 repeats across 6 requests |
| Local DB queries per search fallback | 2 | 1 | 50% | `searchAllSources()` reuses the first result; SQL shape asserted in tests |
| Analytics aggregates | 3 sequential queries (~289 ms) | 1 batch (~130 ms) | ~2.2x, 3→1 round trips | `sequential3` = 289.1 / 289.0 / 289.0 ms vs `batch3` = 114.4 / 176.7 / 99.0 ms (3 runs each) |
| Search analytics writes | 2 unawaited inserts | 1 batched insert in `after()` | 50% fewer writes; no longer droppable | Code path + live `/api/analytics?days=1` showing the new queries |
| Verse save (10-verse payload) | 10 sequential inserts | 1 batch | 10→1 round trips | `saveVerses()`; query count only, latency not benchmarked |
| Playlist reorder (N items) | N sequential updates | 1 batch | N→1 round trips | `reorderPlaylistItems()`; query count only |
| Sermon / playlist detail read | 2 sequential queries | 1 batch | 2→1 round trips | `getSermonWithPoints()`, `getPlaylist()` |

## Route and build metrics

| Metric | Before | After | Improvement | Evidence |
| ------ | -----: | ----: | ----------: | -------- |
| `GET /api/verses` (local hit, warm) | Not measured end-to-end | 182 ms | — | `curl` timing on `next start`; before-state latency includes the +2.3 s schema work that was removed |
| `GET /analytics` first paint | Static shell + client fetch after hydration | 552 ms server response with data inline | 1 client request removed | `curl -w time_total`; HTML contained the populated dashboard |
| Client JS chunks total | 1,469,458 B | 1,469,539 B | No change | `du -sb .next/static/chunks` (code was relocated, not removed) |
| Build time | 24.55 s | 20.18 s, then 24.59 s on repeat | No reliable change | `/usr/bin/time npx next build`; run-to-run spread exceeds the difference, so build time is treated as unchanged |
| TypeScript check | Pass (0 errors) | Pass (0 errors) | — | `npx tsc --noEmit` |
| Tests | 101 passed | 106 passed | +5 tests | `npm test` |

## Not measured

- P50/P95/P99 latency distributions: no load-testing environment or traffic generator is part of this repository.
- Cold-start time on the host platform: only local `next start` cold start was observed (~2.6 s schema initialization).
- Bundle size per route: Next 16's build output for this project does not emit per-route `First Load JS` figures.

## Notes on interpretation

- The DDL saving is the dominant change: it is a fixed cost that was paid on the hottest API path.
- The batch savings scale with payload size (playlists, multi-verse payloads) and remove fixed round trips for aggregate reads.
- Client bundle size is essentially unchanged; this pass intentionally added no dependencies.
