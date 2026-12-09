# 19 — Implementation checklist

## Planning tasks
- [x] Order tasks by priority and dependency
- [x] Trace each task to a finding and document

Everything below is **future work** and is intentionally unchecked.

## Preparation
- [ ] Read README of this folder and `00-overview.md`
- [ ] Confirm clean git state; branch from `feature/powerpoint-preaching`
- [ ] Record `npm test`, `tsc`, `lint`, `build` baseline (14)
- [ ] Get owner decisions D1, D2 (08), D3 (17)
- [ ] Reproduce F01–F07 in a browser; mark any that do not reproduce and drop its task

## P0
- [ ] T01 (F01; 07) `stopPropagation` in handle keys, `defaultPrevented` guard in VerseDisplay, ignore modified arrows. Done when: arrows on a handle only resize

## P1
- [ ] T02 (F05; 07, 09) No commit on click. Done when: stored width is unchanged after clicking a divider
- [ ] T03 (F02; 03, 04, 08) Rail icons expand and show the item, both sides
- [ ] T04 (F04; 05) Centre responds to its own width. Done when: all controls visible at a 360px centre, fullscreen intact
- [ ] T05 (F06; 03, 04) Keep content mounted while collapsed. Done when: chapter and collection selection survive
- [ ] T13a (F03; 02) Move left handle hit area off the scrollbar
- [ ] T13b (F07; 02) Menu above sidebars and handles

## P2
- [ ] T06 (F09; 07) pointerId checks, capture loss, blur
- [ ] T07 (F10; 07) cancel restores both panels
- [ ] T08 (F08; 10) focus handoff on toggle
- [ ] T10 (F12, F14; 04, 10) coarse-pointer target, tab `title`, container thresholds
- [ ] T11 (F11; 09) no animated jump on load
- [ ] T14 (F13; 14, 16) behavioural tests

## P3
- [ ] T09 (F16; 07) End key
- [ ] T12 (F15; 06) align breakpoint

## Verification
- [ ] Mouse
- [ ] Trackpad
- [ ] Touch
- [ ] Keyboard
- [ ] Screen reader
- [ ] Browser resize
- [ ] Refresh and persistence
- [ ] All viewports (06)
- [ ] Browser matrix (12)
- [ ] Edge cases (13)
- [ ] Regression list (14)
- [ ] Performance profile (11)
- [ ] `npm test`, `tsc`, `lint`, `build` no worse than baseline

## Release
- [ ] Update `README.md` and `tasks/todo.md` if behaviour changed
- [ ] F17: owner decides how this reaches `main`
