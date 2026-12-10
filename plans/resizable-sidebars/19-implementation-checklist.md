# 19 — Implementation checklist

Status: **implemented and verified on `feature/resizable-sidebars`, 2026-12-10.** Work is not merged.

## Implementation record

- The working tree already contained uncommitted implementation work when this pass started. It was preserved.
- One deviation was found and corrected: the tree had changed the left sidebar's collapsed state to a fully hidden `0px` panel and removed its icon rail. The plan (T03, `08-collapse-and-restore.md`) requires a 56px rail whose icons expand and open the chosen view, so the rail, 56px width, ARIA values and integration test were restored to the planned behaviour.
- The centre's padding and type now follow container width, and `VerseDisplay` ignores keys already consumed by a handle (`defaultPrevented`).
- Browser coverage was added in `tests/e2e/sidebars.spec.ts` (10 tests) plus the existing Playwright specs.

## Planning tasks
- [x] Order tasks by priority and dependency
- [x] Trace each task to a finding and document

## Preparation
- [x] Read README of this folder and `00-overview.md`
- [x] Confirm git state and use a dedicated branch (`feature/resizable-sidebars`; pre-existing uncommitted work preserved, not branched from `feature/powerpoint-preaching`)
- [x] Record baseline (`npm test`, `tsc`, `lint`, `build`); final results below
- [x] Owner decisions: D3 approved (Playwright installed and used); D1 and D2 implemented as recommended
- [x] Reproduce F01–F07 in a browser; F03/F04 checked by geometry measurement, the rest by Playwright

## P0
- [x] T01 (F01; 07) `stopPropagation` in handle keys, `defaultPrevented` guard in VerseDisplay, ignore modified arrows. Done when: arrows on a handle only resize
- [x] T02 (F05; 07, 09) No commit on click. Done when: stored width is unchanged after clicking a divider
- [x] T03 (F02; 03, 04, 08) Rail icons expand and show the item, both sides
- [x] T04 (F04; 05) Centre responds to its own width. Done when: all controls visible at a 360px centre, fullscreen intact
- [x] T05 (F06; 03, 04) Keep content mounted while collapsed. Done when: chapter and collection selection survive
- [x] T13a (F03; 02) Move left handle hit area off the scrollbar (measured: sidebar 0–56px, handle 56–68px)
- [x] T13b (F07; 02) Menu above sidebars and handles (`lg:z-[46]` over z-40/z-41)

## P2
- [x] T06 (F09; 07) pointerId checks, capture loss, blur
- [x] T07 (F10; 07) cancel restores both panels
- [x] T08 (F08; 10) focus handoff on toggle
- [x] T10 (F12, F14; 04, 10) coarse-pointer target, tab `title`, container thresholds
- [x] T11 (F11; 09) no animated jump on load
- [x] T14 (F13; 14, 16) behavioural tests

## P3
- [x] T09 (F16; 07) End key
- [x] T12 (F15; 06) align breakpoint (`64rem`)

## Verification
- [x] Mouse (drag, click-without-resize, collapse/restore, persistence)
- [ ] Trackpad (not tested on hardware; continuous 1px drags in the performance test act as a proxy)
- [x] Touch (emulated) — `tests/e2e/mobile.spec.ts` taps the bottom tabs on Pixel 7 and iPhone 14, checks both drawers and the scrim, and confirms resize handles are absent; a real touch device is still untested
- [x] Keyboard (arrows, Shift step, Home/End, Enter, Escape, focus handoff)
- [ ] Screen reader (not tested with NVDA/VoiceOver)
- [x] Browser resize (1280 → 1024 → 1440 → 820 → 375 → 1280 with no overflow)
- [x] Refresh and persistence (custom widths survive reload)
- [ ] All viewports (06) — 375, 390, 820, 1024, 1280 and 1440 checked; 320, 360, 414, 480, 768, 1366, 1920, 2560 not individually checked
- [ ] Browser matrix (12) — Chromium, Firefox and WebKit each pass the 10 sidebar tests; Edge, real Safari and iPad landscape remain untested
- [ ] Edge cases (13) — subset verified (both large, both collapsed, rail activation, reload, mounted chapter, cancel); the rest still open
- [ ] Regression list (14) — Playwright covers search, shortcuts, history, parallel mode, translation, routes, mobile drawers; fullscreen, favourites, playlists, collections, sermon outlines, settings and sync were not re-checked
- [x] Performance profile (11) — `tests/e2e/performance.spec.ts`: 800 frames during a long-verse drag, median 16.7ms (~60fps), p95 33.4ms, max 133.3ms, 12 frames over 50ms
- [x] `npm test`, `tsc`, `lint`, `build` no worse than baseline

## Final results (2026-12-10)
| Check | Result |
|---|---|
| `npm test` | 111/111 pass, 8 files |
| `npx tsc --noEmit --incremental false` | exit 0 |
| `npx eslint` on the feature `.ts/.tsx` files | exit 0, 0 errors (2 pre-existing warnings in `VerseDisplay.tsx`) |
| `npm run build` | success |
| `npx playwright test` | 74 total: 72 pass, 1 flaky (parallel-mode reload, passes on retry); Chromium plus Firefox/WebKit sidebar projects and Pixel 7/iPhone 14 mobile projects |

## Cross-browser and touch follow-up (2026-12-10)
| Check | Result |
|---|---|
| `npx playwright test tests/e2e/sidebars.spec.ts --project=firefox --project=webkit` | 20/20 pass |
| `npx playwright test tests/e2e/mobile.spec.ts` | 10/10 pass (Pixel 7 Chromium, iPhone 14 WebKit) |
| `npx playwright test tests/e2e/performance.spec.ts` | pass; median 16.7ms, p95 33.4ms, max 133.3ms |
| Browsers installed | Playwright Firefox 1572 and WebKit 2388 binaries (dev-only, not app dependencies) |

## Release
- [x] Update `README.md` and `tasks/todo.md` if behaviour changed
- [ ] F17: owner decides how this reaches `main` (not merged, per instructions)
