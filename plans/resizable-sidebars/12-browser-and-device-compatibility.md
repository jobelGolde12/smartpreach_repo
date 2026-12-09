# 12 — Browser and device compatibility

## Planning tasks
- [x] List platform features used
- [x] List risks per input and browser

## Features used
Pointer Events and capture, ResizeObserver, CSS custom properties, container queries, `dvh`, `scrollbar-gutter`. Tailwind 4 already requires recent browsers (about Safari 16.4, Chrome 111, Firefox 128), which covers the rest except partial `scrollbar-gutter` support in some Safari versions; the code measures real width, so this is low risk.

## Risks
| Area | Risk |
|---|---|
| Safari / iPadOS | double-tap and long-press on the handle; capture loss |
| Firefox | `::-webkit-scrollbar` styling is ignored, so the scrollbar is wider than 5px and F03 may be worse |
| Windows / Linux classic scrollbars | F03 |
| Touch laptops, tablets ≥1024 | F12; mixed mouse and touch (F09) |
| Trackpad | standard pointer events; no special handling |

## Verification (all untested)
- [ ] Chrome
- [ ] Edge
- [ ] Firefox
- [ ] Safari (macOS)
- [ ] iPad Safari landscape
- [ ] Android Chrome (drawers)
- [ ] Mouse
- [ ] Trackpad
- [ ] Touch
