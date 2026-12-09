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

## Open verification
- [ ] Record a performance profile while dragging with a long book list and long verse (target: no sustained long tasks)
- [ ] Compare before and after T04 and T05
