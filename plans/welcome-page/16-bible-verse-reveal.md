# Bible verse reveal

A section that lets the visitor perform the product's promise: move → the passage appears →
read it. It sits directly under the capability ticker, so it is the first thing after the hero.

## Verse source
`src/components/welcome/verses.ts` holds KJV text copied from `scripts/turso/seed.sql`, already
used by `VerseConsole` and `PulpitToScreen`. No second source, no API call, no invented data.
Chosen passage: **John 14:27** ("Peace I leave with you…"), the one verse of the four the rest of
the page does not already display, so the reveal adds something instead of repeating the console.
Translation label comes from `TRANSLATIONS` (KJV, public domain).

## Composition
- Light band section: eyebrow instruction, serif `h2`, short lead, then a full-width dark frame
  (same `--band` navy as the ticker, so the page keeps one dark).
- Inside the frame the verse is set once, centered: reference, serif quotation, version.
- Default state: the verse is a 16% ghost under a hairline, with `Move across the frame` above
  the frame. Nothing bright, nothing clickable-looking, no glow.
- Revealed state: a soft radial mask around the pointer lifts the verse to full white. No neon,
  no gradient hue, no cursor replacement, no custom cursor.
- Under the frame: the reveal toggle and `John 14:27 · King James Version`.

## Legibility rules
- Verse is 100% white on `#0f172a` (contrast ≈ 16:1) inside the mask; `max-width: 30ch`,
  line-height 1.35, serif.
- Mask falls off in the outer third only (`#000 62% → transparent 100%`), radius is at least 220px,
  so the passage is never a sliver.
- Ghost text keeps the shape of the passage visible before interaction.

## Fallbacks
- Keyboard and touch: a real button toggles `data-open`, which removes the mask entirely.
- Screen readers: the verse is ordinary text in the DOM and is never hidden with `display:none`.
- No JavaScript: a `scripting: none` rule shows the verse revealed.
- Reduced motion: no pointer tracking at all; the verse is shown revealed and static.

## Tasks
- [ ] Confirm the existing verse source and translation
- [ ] Choose the passage
- [ ] Write the section copy within the app's real capabilities
- [ ] Build the panel, ghost layer and masked layer
- [ ] Build the reveal toggle and accessible fallback
- [ ] Style the section to match the page
- [ ] Verify contrast and reading width
