# 03 – Sermon Outline & Notes Workspace

## Title & Executive Summary

**Sermon Outline & Notes Workspace** turns the existing left-sidebar “notes” placeholder into a first-class tool for pastors. During preparation and live delivery, pastors can create structured sermon outlines, attach verse references that jump straight to the display, add free-form notes, and keep everything organized by sermon or series. This reduces context-switching between paper notes, other apps, and Smart Preach.

**Problem solved:** Left sidebar has a notes view state but no real content or persistence; pastors still rely on external notes during preaching.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to create and open sermon outlines with linked verses and personal notes so that I can follow my message flow and instantly display the next scripture without leaving the app.

**Acceptance Criteria**
- [ ] User can create, rename, and delete sermon outlines.
- [ ] An outline supports hierarchical points (I, A, 1…) or simple bullet structure.
- [ ] Each outline item can optionally link a Bible reference; clicking the link displays that verse on the main stage.
- [ ] Free-form notes (markdown or plain text) can be attached at outline or point level.
- [ ] Outlines persist in Turso and are listed in the left sidebar under a “Sermons” / “Notes” section.
- [ ] “Open in presentation” mode highlights the current outline point and auto-advances focus.
- [ ] Mobile-friendly editing and selection.
- [ ] Export outline as Markdown or plain text.
- [ ] Empty state and onboarding tip when no outlines exist.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/turso.ts` – new tables
- `src/lib/serverActions.ts` – CRUD for sermons/outlines
- `src/components/LeftSidebar.tsx` – integrate SermonList
- `src/components/SermonOutline.tsx` (new)
- `src/components/OutlineEditor.tsx` (new)
- `src/components/NotesPanel.tsx` (new)
- `app/api/sermons/route.ts` (optional REST surface)
- `app/settings` or dedicated `/sermons` route if full-page editor desired

### Required APIs / schema / integrations
```sql
CREATE TABLE sermons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  date TEXT,
  series TEXT,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE TABLE outline_points (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sermon_id INTEGER NOT NULL,
  parent_id INTEGER,
  position INTEGER NOT NULL,
  title TEXT,
  body TEXT,
  verse_reference TEXT,
  FOREIGN KEY (sermon_id) REFERENCES sermons(id) ON DELETE CASCADE
);
```
- Server Actions: `createSermon`, `updateOutlinePoint`, `listSermons`, `getSermonWithPoints`, `deleteSermon`.
- No third-party required; optional markdown renderer (e.g. `react-markdown` if added).

### Component breakdown
- **Frontend:** SermonList, OutlineTree, OutlineEditor (contentEditable or textarea-based), linked verse chips.
- **Backend:** Server Actions + Turso schema migration in `initializeDatabase`.
- **State:** Current sermon ID + current point ID lifted or in context so VerseDisplay can be driven by outline navigation.

## Step-by-Step Implementation Guide

1. Extend `initializeDatabase` with `sermons` and `outline_points` tables + indexes.
2. Implement server actions for full CRUD and reordering (position field).
3. Build `SermonList` component shown when left sidebar view is “notes” / “sermons”.
4. Create `OutlineEditor` with ability to add/remove/indent points and attach a verse reference (reuse existing search/reference parser).
5. On verse-link click, call the same `handleVerseSelect` path used by search and navigator.
6. Add “Present outline” mode that highlights the active point and offers next/previous point controls (can reuse VerseDisplay nav buttons or add dedicated ones).
7. Persist last-opened sermon in localStorage for quick resume.
8. Add simple Markdown export (client-side string generation + download).
9. Mobile: ensure editor is usable inside the existing drawer; consider full-screen editor route if needed.
10. Seed one sample sermon outline for first-time users.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Complex nested editing UX | Start with flat or 2-level outlines; avoid deep trees initially. |
| Concurrent edits across devices | Single-device focus first; later add optimistic locking or last-write-wins. |
| Large notes bloating DB | Limit body length; consider external blob storage only if needed later. |
| Accidental deletion mid-service | Soft-delete + undo toast; confirm dialog for permanent delete. |
| Markdown injection / XSS | Sanitize rendered HTML; prefer plain text or safe markdown subset. |
