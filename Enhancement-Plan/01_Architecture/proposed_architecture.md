# Proposed Architecture

## Improvements

### 1. Separate Server/Client Boundaries
- Move data-fetching logic out of `page.tsx` into Server Components or dedicated API hooks
- Keep `page.tsx` focused on layout and interaction, not business logic

### 2. Add Request Memoization / Caching
- Use `unstable_cache` or `fetch` with `next.revalidate` for bible-api.com results
- Cache search results locally with a TTL

### 3. Parallel Data Fetching
- Parallelize `handleSearch` results: fetch verse and parallel fetch in parallel
- Fetch user preferences server-side where possible

### 4. Analytics Taxonomy
- Define consistent event names (`verse_displayed`, `search_performed`, `favorite_toggled`, `sync_session_created`)
- Add a server-side analytics abstraction

### 5. Database Query Optimization
- Replace `SELECT *` with explicit columns in `turso.ts`
- Add pagination limits to unbounded queries (analytics already has LIMIT)
- Use `ON CONFLICT` properly for idempotent operations

### 6. Bundle Optimization
- Review large imports (`lucide-react` imports are targeted, good)
- Dynamic import for `VerseDisplay` if needed (but it's core)

### 7. Caching Strategy
- Bible verse references: cache for 1 hour (immutable content)
- Search results: cache for 5 minutes
- Analytics: no caching, always fresh
- User preferences: client-side only (localStorage)
