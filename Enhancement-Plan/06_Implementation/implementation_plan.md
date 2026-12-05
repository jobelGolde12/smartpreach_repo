# Implementation Plan

## P0 — Critical
- TASK-001: Optimize `handleSearch` to not await `handleVerseSelect` synchronously; make DB save fire-and-forget
- TASK-002: Replace `SELECT *` with explicit column selects in `turso.ts`
- TASK-003: Add framework-level `fetch` caching (`next: { revalidate: 300 }`) for `/api/verses` GET and `/api/sync` GET
- TASK-004: Implement analytics event taxonomy (`verse_displayed`, `search_performed`, `favorite_toggled`, `sync_session_created`)
- TASK-005: Add structured analytics tracking in `app/api/verses/route.ts` and `src/lib/analytics.ts`

## P1 — High
- TASK-006: Improve `VerseDisplay` to avoid calling `getFavorites()` on every verse change; use server action caching or memoization
- TASK-007: Add Suspense boundary around analytics data in `/analytics/page.tsx`
- TASK-008: Improve `searchAllSources` to parallelize independent operations
- TASK-009: Add explicit `revalidate` or `cache` headers for static assets in `public/`
- TASK-010: Add pagination or limits to `searchLogs` queries if unbounded

## P2 — Medium
- TASK-011: Split `page.tsx` state logic into custom hook (`useVerseSearch`)
- TASK-012: Add `loading.tsx` for analytics route
- TASK-013: Improve error handling in API routes (structured errors with request IDs)
- TASK-014: Add event tracking for sync sessions

## P3 — Low
- TASK-015: Optimize bundle imports (already targeted)
- TASK-016: Add `next/link` prefetch hints for major navigation links
