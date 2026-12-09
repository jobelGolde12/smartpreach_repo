# Data Flow Audit

## Critical Flow: Search
User types query -> `SearchBar` (debounced 300ms) -> `handleSearch` (page.tsx) -> fetch `/api/verses` -> `searchAllSources` -> local DB -> keyword map -> bible-api.com -> return verses -> `setSearchedVerses` + `handleVerseSelect` -> `setSelectedVerse` + `setHistory` + DB save (`POST /api/verses`)

Issues:
- `handleSearch` awaits `handleVerseSelect` which saves to DB synchronously — slows response perception
- `handleVerseSelect` performs parallel fetch, sync push, DB save, and history update all in one call
- No caching at `fetch` level for `/api/verses`

## Critical Flow: Verse Selection
`handleVerseSelect` -> updates state (selectedVerse, verseContext, history) -> saves to DB (POST /api/verses) -> pushes sync (if syncId) -> fetches parallel verse

Issues:
- DB save and sync push are sequential and not critical to UI update; should be fire-and-forget
- History slicing creates new arrays; fine for small history
- `parallelMode` fetch is sequential after history update

## Round 2 audit: search data flow (current)

```text
SearchBar (300 ms debounce)
  → GET /api/verses
      → rateLimit (in-memory, per IP)
      → initializeDatabase()  ← memoized promise, 0 round trips after warm-up
      → searchVersesLocally(query)  ← ONE query, indexed for reference-shaped input
      → searchByKeyword / fetchVerse (bible-api.com, 300 s cache)
      → JSON response
      → after(): logSearchAndEvent()  ← one write batch, post-response
  → setSearchedVerses + handleVerseSelect (client fire-and-forget save)
```

Resolved issues from the original audit:

- The schema DDL is no longer part of the request path (previously ~24 round trips per request).
- The local corpus is queried once, not twice; the second query was purely a duplicated fallback.
- Reference-shaped searches use `verses(reference)` instead of scanning `verses(text)`.
- Analytics is one batch written after the response, not two unawaited inserts.

Remaining flow issues:

- `handleVerseSelect` still performs parallel-verse fetch, sync push, DB save, and history update in one call. It is already non-blocking for the display update; splitting it further would be a client refactor without a measured benefit.
- `parallelMode` fetches the secondary translation after the selection; it only happens when the user enabled parallel view.

## Critical Flow: Analytics dashboard (current)

```text
GET /analytics (Server Component)
  → getAnalytics(30)         ← 3 aggregates in 1 batch
  → AnalyticsDashboard(initialData)   ← client, interactive
      → range change / refresh → GET /api/analytics
```

Previously the page was a static client shell that fetched `/api/analytics` after hydration.
