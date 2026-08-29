# Migrations

**Status:** Active  
**Last Reviewed:** 2026-08-29  

**Current approach:** Runtime `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` only.

**Gaps:** No version table; no ALTER path for additive columns; no down migrations.

**Recommendation:** Introduce numbered SQL migrations + applied_migrations table before production data growth.
