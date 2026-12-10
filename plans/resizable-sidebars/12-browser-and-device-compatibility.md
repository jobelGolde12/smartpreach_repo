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

## Verification
Full sidebar suite (`tests/e2e/sidebars.spec.ts`, 10 tests) run per desktop engine; mobile drawer suite (`tests/e2e/mobile.spec.ts`, 5 tests) run per touch device.

- [x] Chrome — Chromium (Desktop Chrome), 10/10 sidebar tests
- [ ] Edge — Chromium-based and expected to match, but not executed in this environment
- [x] Firefox — Desktop Firefox, 10/10 sidebar tests (2026-12-10)
- [ ] Safari (macOS) — approximated by WebKit, 10/10 sidebar tests; real Safari not executed
- [ ] iPad Safari landscape — not executed
- [x] Android Chrome (drawers) — Pixel 7 emulation, 5/5 mobile tests (2026-12-10)
- [x] iPhone Safari (drawers) — iPhone 14/WebKit emulation, 5/5 mobile tests (2026-12-10)
- [x] Mouse — drag, click, double-click and pointer-capture paths covered by the suite
- [ ] Trackpad — not tested on hardware; the frame sampler measured continuous 1px pointer movement as a proxy
- [x] Touch (emulated) — taps, drawer scrims and bottom-tab targets tested on both mobile projects; real touch hardware still untested

No browser-specific failure surfaced. The WebKit mobile run needed the Next.js dev overlay hidden so it would not intercept taps; that is a dev-server artifact, not app behaviour.
