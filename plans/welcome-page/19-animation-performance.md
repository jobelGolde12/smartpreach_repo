# Animation performance

## Rules
- Pointer events → refs and CSS custom properties. Never `setState` per move.
- One rAF loop for the whole footnote of motion; it idles when the pointer is still.
- Only `transform`, `opacity` and a mask position animate: no layout, no paint of the whole page.
- The masked layer is `pointer-events: none` and `will-change` is not sprayed across the tree;
  the veil is composited because it is animated by opacity.
- The mask is one `radial-gradient` on one element with `-webkit-mask-image` mirrored for Safari.
- Hero cut-out: still the single `<picture>`, still `fetchPriority="high"`, still two files
  (600px WebP below 48rem). Its new size is served by the existing 895px file.
- Nothing new is fetched by the reveal: the verse text ships in the HTML.

## Budget
- No added dependencies: 0 KB of JavaScript beyond the component itself.
- The section adds one dark frame and two text layers; no images.

## Tasks
- [ ] rAF-driven, no per-move React state
- [ ] Loop stops when settled
- [ ] Mask and transform only
- [ ] Confirm no new image or network request
- [ ] Measure frames during a fast sweep
