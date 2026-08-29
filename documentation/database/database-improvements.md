# Database Improvements

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. Replace misleading `idx_verses_text_fts` with FTS5 if full-text search is required.  
2. Add migrations system.  
3. Consider `user_id` columns only when auth exists.  
4. Index `search_logs(created_at)` if analytics queries grow.  
5. Verify cascade behavior on favorites when verses deleted.  
6. Health check that runs `SELECT 1`.
