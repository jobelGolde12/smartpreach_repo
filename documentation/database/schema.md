# Schema

**Status:** Active  
**Last Reviewed:** 2026-08-29  

## Table: `verses`

| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER PK AUTOINCREMENT | |
| book | TEXT NOT NULL | |
| chapter | INTEGER NOT NULL | |
| verse | INTEGER NOT NULL | |
| text | TEXT NOT NULL | |
| translation | TEXT DEFAULT 'kjv' | |
| reference | TEXT NOT NULL UNIQUE | conflict target for upsert |
| displayed_at | INTEGER | unix; set on display |
| created_at | INTEGER DEFAULT now | |

Indexes: `idx_verses_reference`, `idx_verses_displayed_at`, `idx_verses_text_fts` (normal index, not FTS5).

## Table: `search_logs`

| Column | Type |
|--------|------|
| id | INTEGER PK |
| query | TEXT NOT NULL |
| result_count | INTEGER |
| created_at | INTEGER |

## Table: `favorites`

| Column | Type |
|--------|------|
| id | INTEGER PK |
| verse_id | INTEGER FK → verses(id) ON DELETE CASCADE |
| created_at | INTEGER |

---

## Related

- [Migrations](migrations.md)
