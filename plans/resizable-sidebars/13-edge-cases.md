# 13 — Edge cases

## Planning tasks
- [x] List edge cases from the code
- [x] Note which have unit coverage

Unchecked means **not verified in a browser**. (U) = the underlying maths has a unit test.

- [ ] Left dragged to minimum (U)
- [ ] Left dragged to maximum
- [ ] Right dragged to minimum
- [ ] Right dragged to maximum (U)
- [x] Both large (U) — End on both at 1024px
- [x] Both collapsed
- [ ] Left collapsed, right large (U)
- [ ] Right collapsed, left large
- [ ] Browser resized during drag (refit is skipped until a later resize; check the result)
- [ ] Browser resized after customising
- [ ] Open on a smaller screen than where widths were saved
- [x] Refresh after customising (F11)
- [ ] Click divider while panel is fitted narrower than preferred (F05)
- [ ] Pointer leaves divider or window
- [ ] Alt-Tab during drag (F09)
- [ ] Second finger or mouse during touch drag (F09)
- [ ] Touch interrupted by system gesture
- [x] Escape during drag, expanded start
- [ ] Escape during drag, collapsed start (F10)
- [ ] Double-click after a drag
- [x] Arrow keys on handle with a verse shown (F01)
- [x] Collapse while in Bible chapter view, then expand (F06)
- [x] Rail icon click, both sides (F02)
- [ ] Cross 1024px with a panel collapsed
- [ ] Viewport 320px and 2560px
- [ ] Zoom 200%
- [ ] Non-default browser font size (F15)
- [ ] Long book, outline, playlist and collection names
- [ ] Long verse and parallel view in a narrow centre (F04)
- [ ] Empty Library, loading, error states
- [ ] "More options" menu open with right panel at 320, 260, 56 (F07)
- [ ] Fullscreen verse with customised widths
- [ ] Storage blocked or private window
- [ ] Corrupt stored values (U)
- [ ] Offline banner shown
- [ ] Dark theme handles
- [ ] Reduced motion
