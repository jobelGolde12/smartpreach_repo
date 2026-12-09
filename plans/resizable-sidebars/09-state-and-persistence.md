# 09 — State and persistence

## Planning tasks
- [x] Search for context, stores, URL state, storage and server preferences
- [x] Map sidebar state and storage keys

## Decision
Keep state in `useSidebarState` and persistence in localStorage. No Zustand/Redux, no database: this is a per-device layout preference and `Home` is the only consumer.

## State
Per panel: `width`, `collapsed`, `previousWidth` (`runtimeRef` mirrors React state). Also `leftSidebarOpen`, `rightSidebarOpen`, `isDesktop`, `availableWidth`.

## Keys
`leftSidebarWidth`, `rightSidebarWidth` (integer px, clamped on read) · `leftSidebarCollapsed`, `rightSidebarCollapsed` (`1`/`0`). Reads and writes are guarded. `previousWidth` is reloaded from the width key. Keep key names so saved layouts survive.

## Gaps
- F05 corrupts the saved width.
- F11: preferences load after mount. Recommended first step: suppress sidebar transitions until preferences are applied (a ready flag). A pre-paint script like the theme script in `app/layout.tsx` is optional and should only follow if the jump is still visible.
- Clearing data (`localStorage.clear()` in `SettingsPanel` and `/settings`) resets the layout. Expected; from the inline panel the in-memory layout stays until reload.
- No cross-tab sync. Not planned.

## Future tasks
- [ ] T02 protect preferred width
- [ ] T11 no animated jump on load
