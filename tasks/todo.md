# Resizable / Collapsible Sidebars Checklist

> Historical record. `plans/resizable-sidebars/` supersedes this list: its browser checks were not re-run
> during that audit, and the current verified state is recorded in `plans/resizable-sidebars/19-implementation-checklist.md`.

## Task 1: Pure Layout Calculations

- [x] Add failing Vitest coverage for width fitting, drag direction, limits, collapse threshold, and restore clamping.
- [x] Implement the minimal pure layout utility (`src/lib/sidebarLayout.ts`).
- [x] Run the focused test file.

## Task 2: Central Sidebar State and Pointer Interaction

- [x] Centralize left/right width, collapse, previous-width, and breakpoint state in `useSidebarState`.
- [x] Add local-storage hydration and validation for the four existing sidebar preference keys.
- [x] Add pointer drag with primary-button validation, pointer capture, global listeners, `Escape` cancellation, and `requestAnimationFrame` updates.
- [x] Add double-click, chevron-equivalent toggle, and keyboard resize behavior.

## Task 3: Shell and Handle Integration

- [x] Mount the left and right accessible resize handles.
- [x] Drive the sidebars through CSS variables while keeping the center `flex: 1` and `min-w-0`.
- [x] Remove the incomplete page-level resize integration without disturbing unrelated work.

## Task 4: Compact and Responsive Sidebar Content

- [x] Add container-query behavior for narrow left and right panels.
- [x] Add collapsed left navigation icons and collapsed Library tab icons using existing Lucide icons.
- [x] Fix dense inputs and rows so they can shrink without horizontal overflow.

## Task 5: Styling and Accessibility Polish

- [x] Complete subtle normal/hover/drag handle visuals using existing color tokens.
- [x] Ensure `col-resize`, focus-visible, dark-mode, and reduced-motion behavior.
- [x] Disable width transitions only during active dragging.

## Task 6: Verification

- [x] Run `npm test` — 101/101 tests pass (6 files).
- [x] Run `npm run lint` — feature files clean; 3 pre-existing unrelated errors remain (`SearchBar.tsx`, `ThemeProvider.tsx`, `useOnlineStatus.ts`).
- [x] Run `npm run build` — production build succeeds.
- [x] Run `npx tsc --noEmit` — clean.
- [x] Run `git diff --check` on feature files — clean (only unrelated `app/settings/page.tsx` EOF blank line).
- [x] Verify left drag, right drag, collapse, restore, previous width, double-click, keyboard, and persistence in Chromium.
- [x] Verify 320, 360, 390, 768, 1024, 1280, 1366, 1440, 1920, and 2560px viewports.
- [x] Confirm no console errors, overlap, broken text, broken tabs, or horizontal page overflow.
- [x] Review the final diff for unrelated changes.

## Final Quality Gate

- [x] Left sidebar: resizable, bounded, collapsible, restorable, compact, and accessible.
- [x] Right Library: resizable, bounded, collapsible, restorable, compact, and accessible.
- [x] Center: flexible, constrained, and free of overlap/overflow.
- [x] Existing header, search, navigation, Bible tools, Library tabs, and content remain functional.
