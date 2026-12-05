# Routing Audit

## App Router Structure
- `/` — main app page (Client Component)
- `/analytics` — analytics dashboard
- `/settings` — settings
- `/display/[id]` — presentation sync display
- `/api/*` — API routes

## Missing
- No `loading.tsx` per route (only global)
- No `error.tsx` per route
- No Suspense boundaries around data-fetching components
- `loading.tsx` exists globally but is minimal

## Navigation
- Internal links use `next/link` (good)
- No custom navigation overriding Next.js behavior
- Mobile bottom navigation uses client-side state, not URL state

## Prefetching
- No `prefetch` usage on links
- No `router.prefetch()` calls
