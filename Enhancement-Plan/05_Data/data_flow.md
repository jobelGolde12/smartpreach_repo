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
