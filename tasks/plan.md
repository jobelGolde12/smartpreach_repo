# Implementation Plan: Resizable / Collapsible SmartPreach Sidebars

## Overview

Enhance the existing SmartPreach three-pane workspace without redesigning it. The left navigation and right Library panels will be resizable from their shared dividers, collapsible to an icon rail, restorable to the user's prior width, keyboard accessible, persisted locally, and responsive to the remaining center workspace. Existing mobile drawers and bottom navigation remain the mobile/tablet architecture.

## Existing Architecture Audit

### App Shell

- **File:** `app/page.tsx`
- **Component:** `Home`
- **Structure:** a full-viewport flex column containing the fixed-height header and a flex-row workspace.
- **Workspace:** `div.flex-1.flex.overflow-hidden.min-w-0` containing `LeftSidebar`, `main#main-content`, and `VerseSidebar`.

### Left Sidebar

- **File:** `src/components/LeftSidebar.tsx`
- **Component:** `LeftSidebar`
- **Content:** Menu, Bible Navigator, Sermon Outlines, Playlists / Series, and inline Settings.
- **Current desktop width:** 320px by default; 85vw capped at 320px on mobile.
- **Current collapse presentation:** 56px (`w-14`) with a vertical "Menu" label.
- **Existing controls:** header collapse chevron and collapsed-state expand chevron.

### Right Sidebar / Library

- **File:** `src/components/VerseSidebar.tsx`
- **Component:** `VerseSidebar`
- **Content:** Related, Collections, Saved tabs; search results; AI suggestions; favorites; recent verses; empty states.
- **Current desktop width:** 20% flex basis with a 300px minimum and 420px mobile cap.
- **Current collapse presentation:** 56px (`w-14`) with a Network icon and vertical "Related" label.
- **Existing controls:** header collapse chevron, collapsed-state expand chevron, and functional tab buttons.

### Main Content

- **File:** `app/page.tsx` plus `src/components/VerseDisplay.tsx`
- **Component:** `main#main-content` and `VerseDisplay`
- **Current sizing:** `flex-1 min-w-0`; it already has the correct flex shrink guard but no minimum-content policy at the shell level.

### Current Layout

- **System:** CSS Flexbox, not CSS Grid.
- **Workspace model:** fixed/flex-basis sidebars around `flex: 1 1 0%` center content.
- **Integration decision:** retain Flexbox. Use `min-width: 0` on the center and fixed effective flex bases on each side. This is equivalent to the requested `minmax(0, 1fr)` center behavior without introducing a Grid rewrite.
- **Existing scaffold:** `src/hooks/useResizableSidebar.ts` and `app/globals.css` already contain unfinished resize-handle styling, but the handle is never mounted and the hook behavior is incomplete.

### Current State Management

- **Application state:** local React state in `app/page.tsx`.
- **Existing resize scaffold:** `useResizableSidebar` owns independent width state and reads `leftSidebarWidth` / `rightSidebarWidth` from local storage.
- **Existing sidebar state scaffold:** `src/hooks/useSidebarState.ts` owns mobile-open and collapsed flags but is not currently used by the page.
- **Preference system:** `PreferencesProvider` stores general UI preferences in local storage; it does not currently include panel dimensions.
- **Decision:** centralize both sidebars in the existing `useSidebarState` hook so width, collapse state, prior width, breakpoint state, and drag state have one owner. No duplicated sidebar state will remain in unrelated components.

### Current Responsive System

- **Breakpoint:** Tailwind `lg` / 1024px.
- **Desktop (>=1024px):** three static panes.
- **Tablet/mobile (<1024px):** left/right panels become fixed off-canvas drawers with overlays; `MobileBottomNavigation` switches views.
- **Behavior decision:** preserve this architecture. Desktop resize handles are not rendered below 1024px.

### Existing Sidebar Controls

- `LeftSidebar`: `ChevronLeft` collapse and `ChevronRight` expand buttons.
- `VerseSidebar`: `ChevronRight` collapse and `ChevronLeft` expand buttons.
- `lucide-react` is installed and already supplies the Book, Scroll, Playlist, Sparkles, Layers, and Heart icons needed for compact states.
- No resizable-panel library is installed. A small pointer-event implementation using existing project primitives is preferable to adding a dependency.

## Architecture Decisions

1. **One layout controller:** `useSidebarState` will own the left and right panel state and expose handle event props.
2. **State model per panel:** `width`, `collapsed`, `previousWidth`, and an internal preferred width used to preserve the user's chosen size across temporary viewport fitting.
3. **Live drag without React-wide rerenders:** pointer movement updates CSS custom properties on the workspace element inside `requestAnimationFrame`; React state is committed on pointer release.
4. **CSS variables:** `--left-sidebar-width` and `--right-sidebar-width` drive the live widths.
5. **Accessible handle:** each divider is a focusable `role="separator"` with `aria-orientation="vertical"`, current/min/max values, and a panel-specific label.
6. **Responsive internals:** CSS container queries on each panel adapt secondary text and right-sidebar tab labels to the panel's actual width, independent of viewport width.
7. **No broad refactor:** the header, search, content, tabs, icons, colors, typography, and navigation remain unchanged.

## Detailed Interaction Design

### Left Sidebar Resize

- Dragging the left divider right increases the left sidebar width.
- Dragging it left decreases the width and gives space back to the center.
- The live maximum is the smaller of the panel maximum and the width that still leaves the configured center minimum after accounting for the opposite panel.
- Releasing below the collapse trigger collapses the panel instead of leaving it unusably narrow.
- The center is always `flex: 1` with `min-width: 0`; it grows and shrinks automatically.

### Right Sidebar Resize

- Dragging the right divider left increases the right sidebar width.
- Dragging it right decreases the width.
- The same center-width constraint and collapse trigger rules apply.
- The opposite panel remains unchanged during a drag; if there is not enough room, the active panel stops at its constraint rather than overlapping the other panel.

### Center Content Response

- The workspace remains: `left sidebar | resize handle | center | resize handle | right sidebar`.
- The center consumes all remaining width.
- Its minimum usable width is **360px**. This is slightly below the current approximately 389px center at a 1024px viewport, while remaining usable for `VerseDisplay` content and preserving the current 320px defaults at the breakpoint.
- Neither sidebar can grow beyond the viewport minus the opposite panel and the 360px center reserve.

### Width Constraints

| Panel | Default | Minimum expanded | Maximum expanded | Collapsed |
|---|---:|---:|---:|---:|
| Left navigation | 320px | 220px | 480px | 56px |
| Right Library | 320px | 260px | 480px | 56px |

- **Left minimum rationale:** the menu labels and existing icons fit at 220px; secondary descriptions are hidden below 260px.
- **Right minimum rationale:** 260px supports the Library header, cards, and empty-state title. The three text tabs cannot fit together at that width, so they become icon-only with accessible names/tooltips below 300px.
- **Maximum rationale:** 480px is large enough for readable Bible navigation, outline, playlist, collection, and Library content without allowing either panel to dominate the workspace.
- **Collapsed rationale:** 56px matches the current `w-14` implementation and accommodates the existing 28-32px icon controls, hover states, and focus rings.

### Collapse Trigger and Hysteresis

- A drag may reach the expanded minimum without collapsing.
- Releasing below **196px for the left panel** or **236px for the right panel** (24px below each minimum) collapses it.
- Restore is explicit through the divider, expand chevron, double-click, or keyboard. It returns to `previousWidth`, so the collapse/restore boundary cannot oscillate around one pixel.
- When restoring, the remembered width is clamped to the current viewport constraint.

### Drag Behavior

- Pointer Events are used: `pointerdown`, `pointermove`, `pointerup`, and `pointercancel`.
- Only the primary pointer and primary mouse button start a drag; right-click and middle-click do nothing.
- Pointer capture is used, with window-level move/up/cancel listeners as a fallback so dragging continues outside the original divider.
- The cursor is `col-resize` on hover and throughout an active drag, including outside the handle.
- Text selection is disabled only while dragging.
- `Escape` cancels an active drag and restores the width at drag start.

### Mouse Behavior

- Left-button press-and-hold follows the pointer continuously.
- The divider remains a small hit target independent of the one-pixel visual border.
- A double-click toggles collapse/restore and does not interfere with ordinary single-click dragging.

### Touch Behavior

- The handle uses `touch-action: none`, so a deliberate handle drag does not scroll the page.
- Normal page scrolling remains available everywhere else.
- Pointer Events provide the same touch path as mouse input.
- The handle's hit area is large enough for touch while remaining visually subtle.

### Keyboard Accessibility

- The handle is focusable with `tabIndex={0}`.
- `ArrowLeft` / `ArrowRight` adjust width according to the physical divider direction.
- `Shift + Arrow` uses a 32px increment; a normal arrow uses 16px.
- `Home` collapses the panel.
- `Enter` or `Space` toggles collapse/restore.
- `Escape` cancels an active pointer drag.
- ARIA values expose the current width, minimum, maximum, and collapsed state.
- Labels are `Resize navigation sidebar` and `Resize library sidebar`.

### Double-Click

- Expanded → collapse while preserving the current width as `previousWidth`.
- Collapsed → restore `previousWidth` (clamped to the current viewport).
- The existing chevron buttons perform the same toggle, so both divider and button restore paths are supported.

### State Persistence

Use the application's existing local-storage convention:

- `leftSidebarWidth`
- `rightSidebarWidth`
- `leftSidebarCollapsed`
- `rightSidebarCollapsed`

- Width values are validated and clamped before use.
- Collapse state is stored as `1` / `0`.
- A user-set width is persisted on drag release, keyboard resize, collapse, and restore.
- Temporary viewport fitting does not overwrite the user's preferred stored width, allowing the panel to recover its preferred size when space becomes available again.

### Animation Behavior

- Active dragging has **no width transition**, so movement is immediate.
- Collapse and restore retain the existing 200ms width transition.
- `prefers-reduced-motion` continues to disable meaningful transitions globally.
- The handle's hover/drag line color uses the existing border and primary color tokens.

### Overflow Handling

- The workspace and center already use `overflow-hidden` and `min-w-0`; these are retained.
- Each sidebar remains `overflow-hidden` with independently scrollable bodies.
- Inputs and flex rows that previously lacked `min-w-0` receive it where needed so controls cannot force horizontal overflow.
- The application must never require horizontal page scrolling.

### Text Wrapping and Internal Responsiveness

- Left menu primary labels truncate rather than breaking mid-word.
- Left secondary descriptions are hidden below a 260px panel width.
- Right tab labels are hidden below 300px, leaving the existing icons as accessible icon-only tabs with `title` and `aria-label`.
- Right empty-state explanatory copy is hidden below 300px; the state title and icon remain visible.
- The Bible book list, outline title, collection/playlist names, and verse references continue using truncation.
- Collapsed left navigation uses the existing BookOpen, ScrollText, and ListMusic icons with tooltips.
- Collapsed Library uses the existing Sparkles, Layers, and Heart tab icons with tooltips and active-state styling.

### Button and Icon Behavior

- Existing collapse buttons remain functional and are desktop-only.
- Existing expand buttons restore the remembered width.
- Existing Library tabs remain functional in expanded and collapsed modes.
- Existing navigation and content controls remain unchanged.
- No large visible "Resize" control or settings panel is added.

### Mobile Behavior

- Below 1024px, resize handles are absent and existing fixed drawers remain the interaction model.
- Mobile drawer widths remain 85vw (left) and 88vw capped at 420px (right).
- The bottom navigation continues to switch between Home, Bible, Search, Related, and Settings.
- Collapsed desktop state does not alter the mobile drawer width.

### Tablet Behavior

- 768-1023px follows the existing tablet/mobile drawer behavior.
- The application does not attempt to force three resizable panes into insufficient width.

### Desktop Behavior

- 1024px and above uses the static three-pane layout.
- The center minimum is enforced against the workspace's actual client width (accounting for the stable scrollbar gutter).
- A browser resize recalculates effective panel widths without changing the user's stored preferred width.
- Collapsed panels remain collapsed across breakpoint changes.

## Potential Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Existing fixed/basis widths | Center could become too narrow | Use explicit effective flex bases and a 360px center reserve |
| Scrollbar gutter reduces client width | Constraint could be off by ~15px | Measure the workspace element's `clientWidth`, not only `window.innerWidth` |
| Nested overflow | Text/buttons could spill sideways | Preserve panel clipping, use `min-w-0`, truncation, and horizontal overflow guards |
| Existing `transition-all` | Width animation could lag while dragging | Disable sidebar width transitions under `body[data-resizing]` |
| Sticky/fixed mobile drawers | Desktop widths could leak into mobile | Scope desktop sizing and handles to `lg` / 1024px |
| Collapse currently resets hook state | Previous width could be lost | Keep width and previous width independent in one controller |
| Circular width dependencies | One panel could constrain the other incorrectly | Keep live effective widths in refs and constrain only the active panel against the opposite effective width |
| Drag pointer leaves handle | Drag could stop unexpectedly | Pointer capture plus window-level listeners |
| Touch scrolling conflicts | Page could scroll during resize | `touch-action: none` only on the handle |
| Browser resize during drag | Layout could jump | Pointer drag has priority; viewport fitting is deferred until drag completion |
| Internal content assumes a fixed width | Labels, tabs, or empty state could break | Panel container queries and targeted `min-w-0` / truncation fixes |
| Hydration mismatch from local storage | Brief server/client layout mismatch | Load preferences after mount, matching existing project practice |
| Unrelated work already in the working tree | User changes could be overwritten | Modify only surgical sections and preserve all unrelated changes |
| No resizable-panel dependency | Less battle-tested interaction code | Keep implementation small, pure calculations separately tested, and verify in a real browser |

## Edge Cases Covered

1. Either panel dragged to its maximum.
2. Both panels configured near maximum.
3. Either or both panels collapsed.
4. Both panels restored.
5. Browser resized while customized.
6. Refresh and reload with persisted preferences.
7. Opening on a smaller screen than the screen that saved the widths.
8. Rapid pointer movement.
9. Pointer movement outside the original divider.
10. Touch drag.
11. `Escape` cancellation.
12. Double-click after a drag.
13. Restoring a remembered width that no longer fits.
14. Switching below and above the 1024px breakpoint while a panel is collapsed.

## Testing Strategy

### Automated Tests

Add Vitest coverage for pure layout calculations:

- default widths fit at 1024px and larger;
- both sidebars near maximum are reduced without violating minimums;
- center reserve remains available;
- left/right drag direction calculations;
- minimum/maximum and viewport constraints;
- collapse triggers;
- restoration clamping;
- persisted-width validation;
- keyboard step calculations.

Also retain source/component compilation checks for the shell, handles, sidebar controls, and accessibility attributes.

### Static Verification

- `npm test`
- `npm run lint`
- `npm run build`

### Browser Verification

Use a real Chromium browser against the local app:

- Drag the left divider and verify the center and right pane move predictably.
- Drag the right divider and verify the center and left pane move predictably.
- Verify hover and active cursor/line feedback.
- Collapse by dragging below threshold, by chevron, and by double-click.
- Restore by divider, chevron, and double-click; verify the previous width is retained.
- Resize both sidebars sequentially and verify the center never falls below its reserve.
- Focus each handle and verify Arrow, Shift+Arrow, Home, Enter/Space, and Escape behavior.
- Verify ARIA separator semantics and labels.
- Verify no console errors and no horizontal document overflow.

### Viewports

- 320px
- 360px
- 390px
- 768px
- 1024px
- 1280px
- 1366px
- 1440px
- 1920px
- 2560px

At desktop widths, also verify each panel at 200, 250, 300, 350, 400, 450, and 500px where permitted by the center constraint, plus collapsed mode.

## Implementation Task List

### Task 1: Pure Layout Calculations

- Add a small layout utility with constants, clamping, fitting, drag-width, collapse-threshold, and restoration calculations.
- Add focused Vitest tests before implementation.

### Task 2: Central Sidebar State and Pointer Interaction

- Upgrade `useSidebarState` into the single owner of widths, collapse state, previous width, viewport fitting, persistence, pointer drag, double-click, and keyboard controls.
- Commit live drag updates through CSS variables and `requestAnimationFrame` without rerendering the whole page on every move.

### Task 3: Shell and Handle Integration

- Mount accessible resize handles between the existing panels.
- Replace the partial `useResizableSidebar` page integration with the central controller.
- Keep the center flex behavior and existing responsive drawer architecture.

### Task 4: Compact and Responsive Sidebar Content

- Add panel container queries for compact text/tabs/empty states.
- Improve collapsed icon rails using existing icons.
- Add targeted `min-w-0`, truncation, and shrink rules to dense form/list rows.

### Task 5: Styling and Accessibility Polish

- Complete subtle handle visuals, active drag feedback, cursor behavior, focus states, and no-transition-while-dragging behavior.
- Ensure dark mode and reduced motion remain correct.

### Task 6: Verification

- Run focused tests, full tests, lint, and production build.
- Exercise pointer, keyboard, double-click, persistence, responsive, and edge-case flows in a real browser.
- Review the final diff for unrelated changes and document the result.

## Checkpoints

- **After Task 1:** pure calculations and unit tests pass.
- **After Task 3:** both panels can be resized in the shell while the center remains flexible.
- **After Task 5:** collapse/restore, keyboard access, persistence, and compact content all work.
- **After Task 6:** automated and browser verification pass with no regressions.
