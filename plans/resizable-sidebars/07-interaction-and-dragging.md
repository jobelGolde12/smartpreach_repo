# 07 — Dragging and keyboard interaction

## Planning tasks
- [x] Trace pointer, double-click and keyboard paths in `useSidebarState`
- [x] Trace other global key listeners
- [x] Specify corrections

## Current flow
`pointerdown` (desktop, primary, button 0) → `preventDefault`, pointer capture, window listeners, `body[data-resizing]` → `pointermove` batched per frame, writes CSS variable → `pointerup` commits and persists; `pointercancel` or `Escape` reverts. Cursor `col-resize`, `touch-action: none` on the handle, text selection off while dragging.

A collapsed panel: moving ≥3px restores and resizes; a single click restores after 250ms (delay lets double-click win).

## Corrections
**F01 (P0).** `handleKeyDown` calls `preventDefault` but not `stopPropagation`. `VerseDisplay` listens on `window` for ArrowLeft/Right and only skips inputs, so one key press resizes **and** changes verse (when a verse can be navigated).
Fix: call `stopPropagation` for keys the handle consumes, and make the `VerseDisplay` listener return when `event.defaultPrevented`. Also ignore Alt/Ctrl/Meta combinations in the handle so history shortcuts keep working.

**F05.** On release without movement, only clean up. Track real movement with the same 3px threshold for expanded panels; never commit width or persist for a click.

**F09.** Compare `pointerId` in up and cancel handlers; ignore a second `pointerdown` while dragging; treat `lostpointercapture` and window `blur` as cancel. Make sure normal `pointerup` runs its commit before capture-loss handling.

**F10.** Snapshot both panels at `pointerdown`; restore both on cancel. Recompute `oppositeWidth` after restoring from collapsed.

**F16.** `End` sets the current maximum.

## Keyboard map (target)
Arrows ±16 · Shift+Arrows ±32 · Home collapse · End maximum · Enter/Space toggle · Escape cancels a pointer drag.

## Future tasks
- [ ] T01 F01
- [ ] T02 F05
- [ ] T06 F09
- [ ] T07 F10
- [ ] T09 F16
