# 08 – Favorites Collections & Tags

## Title & Executive Summary

**Favorites Collections & Tags** upgrades the existing flat favorites list into an organized system. Pastors can group favorite verses into named collections (e.g. “Salvation”, “Comfort”, “Christmas”), apply free-form tags, and quickly filter or open a whole collection during a service. This turns a simple bookmark list into a personal scripture library.

**Problem solved:** Favorites are a single unordered list; no way to organize by theme, series, or occasion.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to organize my favorite verses into collections and tags so that I can quickly find and display thematically related scriptures during preparation or preaching.

**Acceptance Criteria**
- [ ] User can create, rename, and delete collections.
- [ ] A verse can belong to zero or more collections.
- [ ] User can add free-form tags to a verse (or to a collection).
- [ ] Favorites view supports filter by collection and by tag.
- [ ] “Add to collection” action is available from VerseDisplay, search results, and Bible navigator.
- [ ] Collections can be opened as a temporary playlist (integrates with Feature 04).
- [ ] Existing favorites are migrated into a default “Favorites” collection or remain uncategorized.
- [ ] Empty states and confirmation on delete are present.
- [ ] Collections and tags persist in Turso.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/turso.ts` – schema updates
- `src/lib/serverActions.ts` – collection & tag CRUD
- `src/components/VerseSidebar.tsx` – enhanced favorites section
- `src/components/CollectionsPanel.tsx` (new)
- `src/components/TagInput.tsx` (new)
- `src/components/VerseDisplay.tsx` – “Add to collection” menu

### Required APIs / schema / integrations
```sql
CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at INTEGER
);

CREATE TABLE collection_verses (
  collection_id INTEGER,
  verse_id INTEGER,
  position INTEGER,
  PRIMARY KEY (collection_id, verse_id),
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  FOREIGN KEY (verse_id) REFERENCES verses(id) ON DELETE CASCADE
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE verse_tags (
  verse_id INTEGER,
  tag_id INTEGER,
  PRIMARY KEY (verse_id, tag_id)
);
```
- Keep existing `favorites` table for backward compatibility or migrate into a system collection.

### Component breakdown
- **Frontend:** CollectionsPanel, TagInput (chip-style), filter chips in VerseSidebar.
- **Backend:** Server Actions for attach/detach, list by collection/tag.
- **State:** Active collection filter in sidebar; optional context for “current collection”.

## Step-by-Step Implementation Guide

1. Design and apply schema migration (add tables, migrate existing favorites rows into a default collection if desired).
2. Implement server actions: `createCollection`, `addVerseToCollection`, `listCollections`, `getVersesByCollection`, tag helpers.
3. Build CollectionsPanel UI inside the right sidebar (or left) with create/rename/delete.
4. Add “Add to collection…” action (dropdown or modal) on verse cards and main display.
5. Implement TagInput with autocomplete from existing tags.
6. Update favorites list to support collection and tag filters.
7. Optional: “Play collection” button that creates an ephemeral playlist (Feature 04).
8. Ensure mobile drawer layout accommodates the new controls without clutter.
9. Write simple tests for cascade deletes and uniqueness of collection names.
10. Document the new organization model in Settings help text.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Over-complicated UI for simple use case | Keep default path simple (“star” still works); collections are progressive disclosure. |
| Orphan tags | Periodically clean unused tags or hide them from autocomplete. |
| Performance with many tags/collections | Index foreign keys; limit autocomplete results. |
| Migration of existing favorites | Non-destructive; keep old table or copy into default collection. |
| Naming collisions | Enforce unique collection names; suggest alternatives on conflict. |
