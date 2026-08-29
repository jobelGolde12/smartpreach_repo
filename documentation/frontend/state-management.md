# State Management

**Status:** Active  
**Last Reviewed:** 2026-08-29  

- Local React `useState` / `useCallback` / `useEffect` in page and components.  
- Theme: Context in ThemeProvider (persisted — inspect localStorage keys in ThemeProvider).  
- No global store.  
- Server state fetched ad hoc via `fetch`; not cached with SWR/React Query.

**Recommendation:** Preferences context; optional React Query if request volume grows.
