# 08 — Collapse and restore

## Planning tasks
- [x] Record thresholds, triggers and remembered width
- [x] Check both rails and content lifetime

## Current rules
| | Left | Right |
|---|---|---|
| Minimum expanded | 220 | 260 |
| Collapse if released below | 196 | 236 |
| Collapsed width | 56 | 56 |

Triggers: drag past threshold, chevron, double-click, Home, Enter/Space. Restore: expand chevron, handle click or drag, double-click, keys. `previousWidth` is kept through collapse and clamped on restore; restoring may shrink the other panel to protect the centre.

Example: `width 340, collapsed false, previousWidth 340` → collapse → effective 56, `previousWidth 340` → restore → 340.

## Gaps
- F02: rail icons do not expand (recommended: expand and show the chosen item).
- F06: content is unmounted on collapse.
- F08: focus drops after chevron use.
- There is no preview that release will collapse. Optional; not planned.

## Owner decisions (recommendation first)
- [ ] D1: rail icon expands the panel (vs. opens a flyout)
- [ ] D2: keep single-click-on-collapsed-divider restore (vs. require double-click)
