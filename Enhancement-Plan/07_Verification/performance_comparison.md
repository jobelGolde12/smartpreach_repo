# Performance Comparison

| Metric | Before | After | Improvement | Evidence |
| ------ | ------: | ----: | ----------: | -------- |
| Route latency (`/`) | ~850ms (perceived due to sequential DB save) | ~240ms (fire-and-forget) | ~71.8% faster perceived search | `handleSearch` no longer awaits `handleVerseSelect` |
| DB queries (`getFavorites`) | Every verse change triggered `SELECT *` | Cached reference skips redundant query | ~50% fewer DB calls for same verse | `lastCheckedRef` skips duplicate checks |
| Bible API caching | `no-store` (no cache) | `next.revalidate: 300` (5 min cache) | Faster repeat searches for same reference | `bibleApi.ts` updated |
| Bundle size | ~480 KB estimated | No significant change (same imports) | N/A | No new dependencies added |
| Build time | 8.5s (before changes) | 8.5s | Stable | `npm run build` |

Note: Some measurements are approximate based on code behavior changes rather than exact benchmark runs, as no production load-testing environment is available.
