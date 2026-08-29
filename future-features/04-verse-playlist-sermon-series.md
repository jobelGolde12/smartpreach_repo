# 04 – Verse Playlist / Sermon Series Mode

## Title & Executive Summary

**Verse Playlist / Sermon Series Mode** lets pastors pre-assemble an ordered list of verses (a “playlist”) that can be advanced with a single click or keyboard shortcut during the service. This is ideal for sermon series, responsive readings, or any message that moves through a known sequence of scriptures without requiring repeated searches.

**Problem solved:** Pastors currently select verses one-by-one; there is no sequenced, one-tap progression through a prepared set of references.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to build and run an ordered playlist of Bible verses so that I can move smoothly from one scripture to the next during the message without searching again.

**Acceptance Criteria**
- [ ] User can create, name, and delete playlists.
- [ ] Verses can be added to a playlist from search results, Bible navigator, favorites, or by typing a reference.
- [ ] Playlist items can be reordered (drag-and-drop or up/down controls).
- [ ] “Start Playlist” loads the first verse on the main display and shows playlist progress (e.g. 3 / 12).
- [ ] Next / Previous controls (UI + keyboard) advance within the playlist.
- [ ] Current playlist and position persist across page reloads.
- [ ] Playlist can be marked as a “Series” with optional date range or description.
- [ ] Quick “Add current verse to playlist” action from VerseDisplay.
- [ ] Empty and completed states are clear.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/turso.ts` – schema for playlists
- `src/lib/serverActions.ts` – playlist CRUD
- `src/components/PlaylistPanel.tsx` (new)
- `src/components/PlaylistRunner.tsx` (new – progress + controls)
- `src/components/VerseDisplay.tsx` – integrate next/prev playlist awareness
- `src/components/LeftSidebar.tsx` or `VerseSidebar.tsx` – entry point
- `app/page.tsx` – playlist state orchestration

### Required APIs / schema / integrations
```sql
CREATE TABLE playlists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  is_series INTEGER DEFAULT 0,
  created_at INTEGER,
  updated_at INTEGER
);

CREATE TABLE playlist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  playlist_id INTEGER NOT NULL,
  position INTEGER NOT NULL,
  book TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  end_verse INTEGER,          -- optional range
  reference TEXT NOT NULL,
  text TEXT,                  -- optional cached text
  FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
);
```
- Server Actions: `createPlaylist`, `addPlaylistItem`, `reorderPlaylistItems`, `getPlaylist`, `listPlaylists`, etc.

### Component breakdown
- **Frontend:** PlaylistPanel (list + editor), PlaylistRunner (mini-bar on main stage), drag-and-drop (HTML5 or lightweight library).
- **Backend:** Turso + Server Actions.
- **State:** `activePlaylistId`, `playlistIndex` in page-level state or context; sync with existing `selectedVerse`.

## Step-by-Step Implementation Guide

1. Add playlist tables and indexes in `initializeDatabase`.
2. Implement server actions for CRUD and reordering (transactional position updates).
3. Build PlaylistPanel UI: list of playlists, create form, item list with reorder and remove.
4. Wire “Add to playlist” from VerseSidebar, search results, and VerseDisplay overflow menu.
5. Implement PlaylistRunner: thin bar above or below VerseDisplay showing title, position, and next/prev buttons.
6. Override or extend existing `handleNextVerse` / `handlePreviousVerse` when a playlist is active.
7. Persist active playlist + index in localStorage (and optionally Turso for multi-device later).
8. Add keyboard shortcuts (e.g. `]` / `[` or `n` / `p`) when playlist mode is on.
9. Support optional verse ranges (e.g. John 3:16-18) by storing `end_verse` and displaying concatenated text.
10. Test rapid next/prev during simulated live use; ensure no race conditions with concurrent API fetches.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Stale cached text if translation changes | Store reference primarily; re-fetch text on demand or when translation preference changes. |
| Drag-and-drop accessibility | Provide keyboard reordering alternatives. |
| Very long playlists | Virtualize list; warn above 50 items. |
| Conflict with free next/prev chapter navigation | Clear mode indicator; “Exit playlist” button restores normal navigation. |
| Data loss on accidental delete | Soft-delete or confirmation + undo. |
