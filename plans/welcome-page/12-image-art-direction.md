# Hero image: art direction and generation prompt

## What the image must say
SmartPreach is for the moment a preacher names a passage and the room sees it. The image tells that handoff: **a physical Bible becomes a verse on a screen.** No people's faces, no office scenes, no UI mock-ups.

## Placement and composition (decided before the prompt)
- Used as a **die-cut cut-out** (transparent PNG/WebP) sitting over the middle of the oversized headline, covering a few letters, as in the reference.
- Desktop: absolutely placed from 48rem, 28% of the content width, `left: 54%`, `top: -3%`, rotated 4deg. It clips the end of the last headline line, so type is read around it.
- Mobile: in normal flow directly under the headline, 58% of the width, pushed right and rotated 3deg with a small negative top margin. It sits between the headline and the supporting row and hides no word.
- The subject must have a strong silhouette with a clean edge so a white sticker outline can be added in CSS or in post.
- Negative space: none needed inside the image; the page supplies it. The object cluster stays compact.

## Subject (collage of real objects only)
- An open, well-used leather Bible, pages fanned, a thin ribbon marker
- A small wooden pulpit lectern edge or microphone on a gooseneck, cropped
- A flat projection screen corner or a projector beam showing a blank warm-white rectangle (no readable text)
- A hand-held clicker/remote
- A paper index card with handwritten-looking marks (no legible words)
Objects overlap like a layered paper-cutout collage with slight rotation.

## Palette
Warm paper `#f6f3ec`, ink slate `#0f172a`, leather brown, and **one accent: the app's blue `#2563eb`** used only on the projected beam/screen glow. No other hue.

## Style
Editorial still-life photography, softbox light from upper left, soft contact shadows, matte paper texture, shallow depth, sharp edges. Premium magazine feel.

## Prompt
> Editorial still-life photo collage of a pastor's pulpit objects as a die-cut sticker cut-out: a worn open leather Bible with fanned pages and a ribbon marker, a slim gooseneck microphone, a small handheld presentation clicker, a paper index card with abstract pen marks, and the corner of a projection screen casting a clean blue-white beam. Objects overlap in a compact layered paper-collage arrangement with slight rotations, strong readable silhouette, soft softbox light from upper left, matte textures, gentle contact shadows. Palette: warm off-white, slate-black, leather brown, with a single cobalt blue (#2563eb) accent only in the screen glow. Isolated on a plain pure-white background for easy cut-out, portrait 4:5, high detail, premium magazine art direction.

## Negative prompt
text, letters, words, logos, watermark, faces, people, hands with distorted fingers, glossy 3D render, neon, purple gradient, floating blobs, generic laptop, office scene, stock photo look, clutter, background scenery

## Delivered files
Image generated from the prompt above and reviewed in the hero at 320 to 1920px:
- master: `public/welcome/hero-cutout.png` (895×1120, transparent background)
- web: `public/welcome/hero-cutout.webp` (895×1120, 56 KB)
- phone: `public/welcome/hero-cutout-600.webp` (600×751, 34 KB)
- Alt text: "An open Bible on a wooden lectern beside a gooseneck microphone and a presentation clicker, with a projector screen casting a blue beam behind them"

The `<picture>` element serves the 600px file below 48rem and the full WebP above it. It is the only
image on the page: no stock photography, no UI mock-up. The white die-cut edge is the CSS
`drop-shadow` outline from the reference's sticker treatment.

## Tasks
- [x] Define subject, placement and palette
- [x] Write prompt and negative prompt
- [x] Generate image
- [x] Review: silhouette clean, no legible text, no artifacts
- [x] Optimize to WebP, add 600px variant
- [x] Integrate as cut-out over the headline (desktop and mobile compositions)
