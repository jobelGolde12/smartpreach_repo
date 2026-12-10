# 06 — Responsive behaviour

## Planning tasks
- [x] Read actual breakpoints
- [x] Calculate expected sizes for every target width
- [x] Decide narrow-viewport behaviour

## Decision
Keep the existing architecture: ≥1024px three panes with handles; below it, drawers plus `MobileBottomNavigation`. No new breakpoints.

## Expected sizes (calculated from classes and constants, not measured)
| Viewport | Mode | Left / right | Centre with defaults |
|---|---|---|---|
| 320 | drawers | 272 / 282 | full |
| 360 | drawers | 306 / 317 | full |
| 375 | drawers | 319 / 330 | full |
| 390 | drawers | 320 / 343 | full |
| 414 | drawers | 320 / 364 | full |
| 480 | drawers | 320 / 420 | full |
| 768, 820 | drawers | 320 / 420 | full |
| 1024 | panes | 320 / 320 | ≈369–384 |
| 1280 | panes | 320 / 320 | ≈625–640 |
| 1366 | panes | 320 / 320 | ≈711–726 |
| 1440 | panes | 320 / 320 | ≈785–800 |
| 1920 | panes | 320 / 320 | ≈1265–1280 |
| 2560 | panes | 320 / 320 | ≈1905–1920 |

Ranges reflect an optional 15px scrollbar gutter. With both panels saved at 480 and a 1009px workspace, fitting gives about 311 / 337 and a centre of about 361.

## Notes
- Temporary fitting does not overwrite `previousWidth` (except through F05).
- Crossing the breakpoint closes drawers and keeps desktop collapse preferences.
- F15: either use `window.matchMedia('(min-width: 64rem)')` in the hook, or leave and document.

## Open verification
- [ ] Check all 13 widths in a browser (375, 390, 820, 1024, 1280, 1440 checked)
- [ ] Check phone landscape and 125–200% zoom
- [x] T12 align the JS breakpoint (F15)
