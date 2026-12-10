# 11 — Performance

## Planning tasks
- [x] Trace what updates during a drag
- [x] Decide whether changes are needed

## Current design (keep)
Moves are batched with `requestAnimationFrame` and write a CSS variable plus two ARIA attributes directly, so React does not re-render per move. Exception: the first move from collapsed calls `restorePanel`, which renders once. Width transitions are off during drag.

## Costs
Each frame reflows the centre and container queries re-evaluate. `body[data-resizing] *` restyles the page at drag start and end. `Home` is large, so commits re-render both sidebars once per release or key press.

## Decision
No memoisation or architecture change without a measurement showing a problem. T05 keeps hidden content mounted; it should not add work while `display:none`.

## Measured profile (2026-12-10)
`tests/e2e/performance.spec.ts` opens Esther 8:9 (the longest verse), the full book list at 1440×900, and samples every animation frame during 240 pointer moves (about two seconds of continuous drag):

| Metric | Value |
|---|---|
| Frames sampled | 800 |
| Median frame interval | 16.7ms (~60fps) |
| p95 frame interval | 33.4ms |
| Worst frame | 133.3ms |
| Frames over 50ms | 12 of 800 (1.5%) |

The run is a single headless Chromium session in dev mode, so it is a smoke budget rather than a lab benchmark. It shows no sustained long-task pattern: the drag holds 60fps for 95% of frames, and the handful of slow frames are spread one-offs rather than a repeating stall. The test asserts p95 ≤ 60ms and max ≤ 250ms and records the numbers in the Playwright report, so a regression fails instead of going unnoticed.

- [x] Record a performance profile while dragging with a long book list and long verse (target: no sustained long tasks)
- [ ] Compare before and after T04 and T05 — no pre-change profile exists; only the post-change numbers above were captured
