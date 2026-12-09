| File | Change | Reason | Task |
| ---- | ------ | ------ | ---- |
| `app/page.tsx` | `handleSearch` no longer awaits `handleVerseSelect` synchronously; fire-and-forget | Improve perceived search speed | TASK-001 |
| `src/lib/turso.ts` | Replaced `SELECT *` with explicit column list in `searchVersesLocally` | Reduce DB overhead and memory | TASK-002 |
| `src/lib/bibleApi.ts` | Changed `cache: 'no-store'` to `next: { revalidate: 300 }` for `fetchVerse` and `searchByKeyword` | Add 5-minute framework caching for verse API responses | TASK-003 |
| `Enhancement-Plan/04_Analytics/event_taxonomy.md` | Created event taxonomy with 16 standard events | Provide consistent analytics naming | TASK-004 |
| `src/lib/analytics.ts` | Added `AnalyticsEventType`, `trackEvent`, `AnalyticsProperties` | Structured analytics abstraction | TASK-004 |
| `app/api/analytics/event/route.ts` | Added POST endpoint for structured analytics events | Server-side event tracking | TASK-005 |
| `app/api/verses/route.ts` | Updated GET to log `search_performed`; POST to log `verse_displayed` | Implement taxonomy in core routes | TASK-005 |
| `src/components/VerseDisplay.tsx` | Added `useRef` to skip redundant `getFavorites()` DB calls for same verse reference | Reduce unnecessary DB queries | TASK-006 |
| `__tests__/features.test.ts` | Updated assertion from `display` to `verse_displayed` | Match new event taxonomy | TEST |
| `src/lib/turso.ts` | Single-flight memo for `initializeDatabase()`; one-time init timing log; reference-indexed query for reference-shaped searches | Stop 24 DDL round trips per request; avoid full-table scans for references | TASK-006, TASK-007 |
| `app/api/verses/route.ts` | `await initializeDatabase()`; reuse single local query; `after()` analytics; batched `saveVerses`; generic error messages; unused import removed | Remove per-request DDL, duplicate DB query, dropped analytics, N inserts, error leakage | TASK-006, TASK-007, TASK-008, TASK-010, TASK-014 |
| `src/lib/serverActions.ts` | Added `saveVerses` + `logSearchAndEvent`; batched `getAnalytics`, `getSermonWithPoints`, `getPlaylist`, `addPlaylistItem`, `reorderPlaylistItems`; explicit columns replacing `SELECT *`; normalized analytics rows; error-safe `logUsageEvent` | Fewer round trips, smaller payloads, serializable analytics data, resilient logging | TASK-008–TASK-011 |
| `src/lib/security.ts` | Prune expired rate-limit buckets once the map reaches 5000 entries | Bound memory in long-lived processes | TASK-012 |
| `app/analytics/page.tsx` | Rewritten as a Server Component loading `getAnalytics()` directly; `force-dynamic`; metadata | Remove client fetch and loading flash; no internal HTTP hop | TASK-013 |
| `app/analytics/AnalyticsDashboard.tsx` | New client component holding the existing dashboard UI and receiving `initialData` | Preserve range/refresh/CSV interactivity with SSR data | TASK-013 |
| `__tests__/databasePerformance.test.ts` | New test file: schema memoization, query shapes, analytics batch | Regression protection for this pass | TASK-015 |
| `__tests__/features.test.ts` | Analytics UI assertions point at the dashboard component; import assertion relaxed | Follow relocated code without weakening intent | TASK-015 |
