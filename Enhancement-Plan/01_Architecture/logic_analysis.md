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

## Round 2 findings (implemented)

- **Data-access duplication removed.** `POST /api/verses` had its own per-verse save loop while `saveVerse` also existed; both now converge on `saveVerses` (batch), so persistence logic has one implementation for bulk writes.
- **Schema lifecycle centralized.** Initialization was invoked from three places (route handler, `turso.ts` module load, `serverActions.ts` module load). It is now a single memoized operation, safe to call from any entry point.
- **Search source ordering.** Local ranked results intentionally keep priority over the upstream API; the fallback now reuses the local result instead of re-querying.
- **Analytics write path unified.** Two call sites (`logSearch`, `logUsageEvent`) were issuing separate writes for one user action; `logSearchAndEvent` performs both atomically.
- **Row-to-JSON mapping centralized.** `getAnalytics` now returns plain, normalized records used by both the JSON route and the server-rendered page.
- **Error surface narrowed.** Internal messages no longer cross the API boundary.

Still intentionally not abstracted:

- Components call server actions directly. With no auth or request context, adding a service/repository layer would add indirection without benefit.
- `page.tsx` remains one large interactive client component; splitting it is a maintainability choice, not a measured performance win.
