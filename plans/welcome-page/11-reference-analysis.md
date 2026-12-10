# Reference analysis (uploaded image: "vrisa" product-studio hero)

The reference is a design language, not a template. Nothing below is copied literally.

## What the reference does
- **Navigation:** logo left, a short centered link row with an underlined active item, one dark pill CTA on the right. Quiet, no sidebar-style SaaS chrome.
- **Headline as the hero object:** three stacked lines in very large uppercase. Weights alternate inside one line: a thin, widely spaced serif for one word, a heavy grotesque for the next.
- **Image interrupts the type:** a die-cut collage sticker (white outline, mixed objects) sits over the middle of the headline and covers letters. Type is read around it.
- **Small accents:** one warm orange sun/flower shape tucked at the top right of the image. One accent hue, used rarely.
- **Supporting row under the headline, three columns:** left a two-line description and an outlined button; centre a dark pill with a round play control; right two large numerals with short captions.
- **Base:** warm off-white with a faint grid. Near-black text. Orange-red accent.
- **Bottom band:** full-width black ticker of service names separated by small accent icons.

## Principles we keep
1. Typography is the composition. Weight contrast (thin serif vs heavy sans) inside a single headline.
2. One cut-out image breaks the headline and extends past the text column.
3. Three-column supporting row below the headline: description + action, a secondary action, two or three large numbers.
4. One accent colour, used sparingly.
5. A full-width dark band as a hard edge between sections.
6. Thin-line navigation with one filled CTA.

## What changes for SmartPreach
| Reference | SmartPreach |
|---|---|
| "We craft user-driven products" | Application statement from real purpose: finding a verse and putting it on the screen |
| Agency collage of creative objects | Collage of the real pulpit-to-screen story: open Bible, a projected verse, a speaker's hands, a second screen |
| "100+ products / 8+ industries" | Only true numbers from the code, e.g. count of translations in `TRANSLATIONS`, count of theme keywords (9). No client or project counts |
| "Case Studies" play pill | "Open SmartPreach" (the one real action; there is no sign-in) |
| Orange-red accent | Derived from the app's primary blue `#2563eb` (dark mode `#3b82f6`); a warm paper base `#f6f3ec` and slate ink `#0f172a` |
| Service ticker | Real capability ticker: Reference search, Theme search, Spoken reference, Fullscreen, Second screen, Playlists, Outlines, PowerPoint decks, Analytics |
| Serif display word | Serif is already the app's scripture typeface, so the thin-serif/heavy-sans contrast reuses existing identity; Geist stays for UI |

## Fonts
Preserve what exists: Geist for the heavy grotesque, the app's existing scripture serif for the thin display words. No new font unless a visual test shows the existing serif is too heavy at display size; in that case justify before adding.

## Implemented

- Serif confirmed: the app renders scripture with Tailwind's `font-serif`. The page declares
  `--serif: ui-serif, Georgia, Cambria, "Times New Roman", serif` and uses weight 400 only, so no
  font was added. Geist stays the heavy grotesque (weight 800).
- Tokens live in `.page` in `welcome.module.css`: canvas `#f6f3ec`, ink `#0f172a`, soft `#475569`,
  line `#d8d3c6`, accent `#2563eb` (dark `#3b82f6`). Dark mode swaps to zinc/`#0a0a0f`.
- Headline: four short uppercase lines, sans/serif alternating, `clamp(2.5rem, 14.5cqi, 4.25rem)`
  on phones and `10cqi` from 48rem. Container is `.heroStage` (renamed after it collided with the
  pinned section's `.stage`).
- Supporting row: description + outlined action, the dark `Open SmartPreach` pill with a blue
  play disc, and two real figures (4 public-domain translations, 9 theme words) taken from
  `TRANSLATIONS` and `THEMES`.
- Capability band: dark full-width marquee of the nine real capabilities; the duplicate list is
  `aria-hidden`, and reduce-motion wraps it instead of scrolling.

## Tasks
- [x] Analyse reference
- [x] Confirm the scripture serif's actual family and available weights
- [x] Define design tokens (paper, ink, muted, accent, border)
- [x] Implement oversized headline with serif/sans weight contrast
- [x] Implement three-column supporting row
- [x] Implement dark capability ticker band
