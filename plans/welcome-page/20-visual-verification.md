# Visual verification

Run in a real browser against `npm run dev`, Chromium, light and dark.

## Hero
- Sizes: 1920×1080, 1440×900, 1366×768, 1280×720, 1024, 768, 430, 390, 375, 320.
- The image is a subject of the composition, not a sticker beside it.
- No glyph of the headline is covered; the type sits above the cut-out.
- The image is sharp at 1440 and 1920 (not upscaled past its 895px source).
- The support row, CTA and ticker keep their spacing; no horizontal overflow at any size.
- Mobile keeps a large image; it is not a thumbnail.

## Verse reveal
- Entry from top, bottom, left, right and the four corners: the reveal appears at the pointer, not
  at a fixed side.
- Slow crawl, fast sweep, small jitter, large traversal, rapid direction changes: no teleporting,
  no rubber-banding, no dropped frame of intent.
- Enter then leave immediately: the reveal contracts instead of cutting.
- Enter from the outer edge and sweep across: the mask stays inside the frame.
- Revealed verse is readable, not a sliver.
- Toggle works with keyboard; focus is visible; the verse is in the accessibility tree.
- Reduced motion: static revealed verse, no pointer tracking.
- Touch emulation: tap places the reveal, instruction says `Tap to reveal`.

## Tasks
- [ ] Measure boxes at every breakpoint
- [ ] Screenshot desktop light and dark
- [ ] Screenshot mobile light and dark
- [ ] Test all eight entry directions
- [ ] Test slow/fast/small/large movement and reversals
- [ ] Test enter→leave immediately
- [ ] Test keyboard toggle and visible focus
- [ ] Test reduced motion
- [ ] Test touch emulation
- [ ] Confirm no console errors and no horizontal overflow
