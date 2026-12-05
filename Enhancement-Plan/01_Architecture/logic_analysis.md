# Logic Analysis

## Duplicated Logic
- `normalizeSpokenReference` exists only in searchEngine
- `sanitizeQuery` used in security and API routes
- Verse saving logic duplicated between POST /api/verses and serverActions

## Unnecessary Client-Side Processing
- `page.tsx` handles all state (search, verse selection, sidebar, history, sync) in one component
- `handleSearch` does fetch, state updates, history management, and verse selection in sequence
- `handleVerseSelect` saves to DB, pushes sync, and updates history synchronously

## Expensive Operations
- `fetchVerse` uses `cache: 'no-store'` — prevents framework-level caching
- `searchByKeyword` makes external API calls without caching
- `VerseDisplay` calls `getFavorites()` on every verse change (database call)
- `verseContext` tracking is manual and could be derived
- `parallelMode` triggers a second API call sequentially instead of in parallel with primary

## Tight Coupling
- Page component depends directly on `fetch()` for all data
- `VerseDisplay` imports server actions (`addToFavorites`) and uses them directly
- `LeftSidebar` has complex internal navigation state tied to parent

## Security
- Rate limiting uses in-memory Map (not distributed-safe but acceptable for single instance)
- Sanitization strips control chars and limits length
- CSP configured in next.config.ts
