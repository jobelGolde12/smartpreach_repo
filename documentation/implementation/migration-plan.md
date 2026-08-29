# Migration Plan

**Status:** Active  
**Last Reviewed:** 2026-08-29  

**Today:** IF NOT EXISTS bootstrap only.

**Target:**
1. `schema_migrations` table.  
2. Numbered SQL files under `migrations/`.  
3. Runner invoked at startup after client create.  
4. Never destructive without backup.

Apply before adding columns for notes/user_id.
