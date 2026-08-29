# Error Handling

**Status:** Active  
**Last Reviewed:** 2026-08-29  

| Layer | Pattern |
|-------|---------|
| API routes | try/catch → JSON `{ error }` with 4xx/5xx; translate/AI often return 200 with fallback |
| Server actions | `{ success, error? }` or empty arrays |
| Client | Loading flags; limited dedicated error UI (**Needs Verification** of all paths) |
| Route-level | `app/error.tsx`, `not-found.tsx`, `loading.tsx` |

**Improvements:** Consistent error codes; toast/banner for operator-visible failures during live service.
