# 14 — Testing strategy

## Planning tasks
- [x] Run existing tests, type check and lint on feature files
- [x] Identify coverage gaps
- [x] Define test layers

## Gap (F13)
Maths is tested. The 4 "integration" tests only search source text, and Vitest runs in `node` with no DOM, so drag, keys, focus and layout are untested.

## Layers
1. **Unit (no new dependency):** extend `sidebarLayout.test.ts`; extract any new decision logic (click vs drag, End width, cancel snapshot) as pure functions and test it.
2. **Browser (needs approval, see 17):** Playwright for F01–F08, persistence, viewports. Geometry bugs cannot be proven in a simulated DOM.
3. **Manual:** `13-edge-cases.md` and `12-...compatibility.md`.

Write the failing test or reproduce manually **before** each fix.

## Functional
Resize, collapse, restore, persistence, keyboard, touch.

## Visual
Text, icons, buttons, spacing, tabs, empty and selected states, light and dark.

## Viewports
320, 360, 375, 390, 414, 480, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560.

## Regression
Search and `/` shortcut, voice search, verse next/previous and arrows, history, fullscreen, parallel view, translation, favourites, playlists, collections, sermon outlines, settings panel, sync session, "More options", mobile drawers and bottom nav, `?view=` links.

## Commands
`npm test` · `npx tsc --noEmit` · `npm run lint` · `npm run build`
Full-repo lint and build were not run during planning.

## Future tasks
- [x] Record lint and build baseline before changing code
- [x] T14 behavioural tests (`tests/e2e/sidebars.spec.ts`, 10 tests)
