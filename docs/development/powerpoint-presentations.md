# PowerPoint Preaching Presentations — Implementation Plan

Status: approved for implementation on `feature/powerpoint-preaching`
Last updated: 2026-12-05

## 1. Summary

Pastors can upload a PowerPoint deck, keep it in a personal presentation
library, and preach from it inside SmartPreach with slide navigation,
fullscreen, black-screen, speaker notes, and thumbnails. The uploaded deck's
design is authoritative: SmartPreach only supplies the frame and controls.

## 2. Constraints discovered in the existing app

| Area | Reality |
|------|---------|
| Framework | Next.js 16 App Router, React 19, TypeScript strict |
| Deployment | Vercel (serverless) per README and `.vercel/` |
| Database | Turso (libSQL) only, no local DB allowed |
| File storage | None — no Vercel Blob, S3, or bucket configured |
| Authentication | None — the app is single-user and has no user accounts |
| Existing "presentation" | `presentation_sessions` is verse sync between devices, unrelated to files |
| Offline pattern | IndexedDB is already used for the offline Bible (`src/lib/offlineBible.ts`) |

## 3. Architecture decision

**PPTX is parsed and rendered entirely in the browser** with
[`@meshesha/pptxjs`](https://pptx.js.org) v2 (MIT, one runtime dependency:
`fflate`).

```text
User selects .pptx
      ↓
Validate (extension, MIME, size, ZIP signature, OOXML entries)
      ↓
Parse package (pptxjs, in the tab)
      ↓
Store original file + metadata in IndexedDB (device-local)
      ↓
Render slides to HTML/SVG inside the tab (pptxjs)
      ↓
SmartPreach presentation viewer (our chrome + controls)
```

### Why not LibreOffice → PDF → PDF.js

- Vercel's serverless runtime cannot run `libreoffice --headless`; installing
  system packages is not supported.
- There is no object storage for the original deck or converted PDF, and no
  authentication to protect uploaded files.
- A dedicated conversion worker/container plus storage plus auth is a much
  larger architecture than this app currently has.

Browser-native rendering is the only option that works **unchanged in
production**, needs no new infrastructure, and keeps decks private on the
pastor's device.

### Why pptxjs v2

- Reads OOXML directly: masters, layouts, themes, text, 180+ shapes,
  images, tables, charts, SmartArt, embedded media, speaker notes.
- Renders to HTML/SVG, so text stays crisp at any projector resolution.
- Maintained (2.0.0, Nov 2026), MIT, `fflate` only, no jQuery.
- Ships a React adapter and an imperative viewer (`next`, `goTo`,
  `toggleFullscreen`, events).
- Escapes document content and only allows safe link schemes.

Rejected: `pptx-preview` (unmaintained, heavier: JSZip + lodash + echarts),
`PPTX2HTML` (abandoned), canvas-only renderers (blurry text, weaker text
layout), PptxGenJS (generation only, no viewer).

## 4. Storage model

Device-local IndexedDB database `smartpreach-presentations`, object store
`presentations` (keyPath `id`):

```ts
interface StoredPresentation {
  id: string
  title: string
  originalFileName: string
  file: Blob              // original .pptx, never uploaded
  size: number
  slideCount: number
  width: number           // CSS px from the deck (e.g. 1280)
  height: number          // e.g. 720
  notes: string[]         // speaker notes per slide
  previewHtml: string     // rendered first slide (shadow-DOM scoped)
  previewCss: string
  lastSlide: number       // resume position, 0-based
  createdAt: number
  updatedAt: number
  status: 'ready' | 'failed'
  error?: string
  warnings: string[]
}
```

No Turso schema change. A `presentations` table cannot hold the binary (Vercel
request limits, row size, cost), and metadata without the file would create
broken entries on other devices. IndexedDB matches the existing offline-Bible
pattern and keeps untrusted files off the server. Trade-off, documented for
users: presentations live in this browser/device and are removed by
"Clear All Local Data" or clearing site data.

## 5. Handling matrix

| Topic | Approach |
|-------|----------|
| Text/typography | pptxjs maps fonts, sizes, weights, spacing, alignment; theme fonts resolved. Missing fonts fall back (see §6) |
| Colors/backgrounds | Theme colors, solid/gradient/pattern/picture fills rendered by pptxjs |
| Shapes | 180+ presets, custom geometry, rotation/flip, outlines, shadows (partial) |
| Images | Inlined from the package at original resolution; aspect ratio preserved |
| Tables | Rendered as HTML tables with theme styles and merged cells |
| Charts | SVG bar/line/area/pie/doughnut/scatter/combos |
| SmartArt | Drawn from PowerPoint's cached drawing |
| Animations/transitions | Slide *transitions* via pptxjs options; object animations are flattened (static slide) |
| Embedded video/audio | Played by pptxjs; linked media stays a link |
| Speaker notes | Extracted by pptxjs (`RenderedSlide.notes`), shown in presenter panel |
| Fonts | Exact font if installed/available; otherwise CSS fallback stack. A warning lists substitute risk when the deck declares uncommon fonts (best-effort text scan) |
| Aspect ratio | Deck width/height passed to the viewer; slides scale with `contain`, never stretched |
| Unsupported features | Macros (`.pptm` refused as `.pptx`-only), EMF/WMF images, 3D objects, WordArt effects: renderer shows a placeholder or closest approximation; documented in the UI help |
| `.ppt` (legacy binary) | Rejected with a clear "export as .pptx" message; browser renderer does not support the binary format |
| PDF | Out of scope for this feature |

## 6. Font strategy

1. Use the font family declared in the deck when the browser has it.
2. Fall back to a metrically safe stack ending in `sans-serif`/`serif` per
   typeface class.
3. Do not inject remote font services (no per-file font downloads, CSP stays
   unchanged).
4. Surface a one-time warning in the viewer when the deck names fonts that are
   not commonly available, so the pastor knows the deck may shift slightly.

## 7. Upload, validation, lifecycle

```text
validate → parse → store → ready
                 ↘ failed (delete or retry)
```

- Accept `.pptx` only, max **100 MB**.
- Check extension, MIME (`application/vnd.openxmlformats-officedocument.presentationml.presentation`,
  plus empty/octet-stream from some browsers), ZIP magic `PK\x03\x04`, and the
  presence of `[Content_Types].xml` + `ppt/presentation.xml` via `fflate`.
- Reject encrypted/corrupt packages and `.ppt`; never trust the extension.
- Parse errors show a friendly message with the "export as PPTX" advice; no
  stack traces.
- Deleting a presentation removes the record and its Blob from IndexedDB.
- Processing runs in the tab; the library stays usable (no server blocking).

## 8. Viewer and preaching controls

- Route `/presentations` — library, upload dropzone, rename/delete/present.
- Route `/presentations/[id]` — viewer (client-only, `next/dynamic`).
- Slideshow mode with pptxjs's toolbar hidden; our controls:
  - Prev / next / first / last, slide counter, direct slide number jump.
  - Thumbnail strip, generated by cloning rendered slides at small scale.
  - Present mode: hides app chrome, dark stage, auto-hide controls.
  - Black screen (`B`) and pause/hide (`P`) without leaving the presentation.
  - Fullscreen via the Fullscreen API on the wrapper (controls included).
  - Speaker notes panel with current slide notes and next-slide preview.
- Keyboard: `→ ↓ Space PgDn` next, `← ↑ Backspace PgUp` prev, `Home`/`End`,
  `F` fullscreen, `B` black, `Esc` exit fullscreen/present mode. Shortcuts are
  ignored while typing in inputs.
- Slide position is saved per deck and restored on open ("Continue").

## 9. Performance

- Only the current slide is visible; pptxjs keeps rendered slides in memory.
- Thumbnails are cloned on first open, not on library load.
- Library cards use the pre-rendered first-slide HTML in a shadow root, so a
  deck is never re-parsed just to draw the list.
- Adjacent-slide preloading is inherent (all slides remain rendered); no
  full-resolution images are requested from a server.

## 10. Security

- Files never leave the device; no upload endpoint, no public URLs.
- Rendering library escapes text and sanitizes hyperlinks; external links open
  with `rel="noopener noreferrer"`.
- ZIP-bomb limits enforced by pptxjs plus our 100 MB cap.
- Filenames are display-only strings; storage keys are generated UUIDs, so
  path traversal is impossible.
- No `dangerouslySetInnerHTML` in our components — the first-slide preview is
  set inside an isolated shadow root via `ShadowRoot.innerHTML` after the
  library's escaping, and never interpolates user filenames.

## 11. Accessibility

- All controls are real buttons with labels and visible focus rings.
- Slide changes announced through an `aria-live` region.
- Thumbnails are labeled "Slide N of M".
- Notes panel scrolls independently; keyboard shortcuts do not trap focus.
- Fullscreen respects `prefers-reduced-motion` for transitions.

## 12. Responsive behaviour

- Desktop/laptop first: slide centered, thumbnails below, notes side panel.
- Tablet: same, notes panel becomes an overlay sheet.
- Mobile: slide fits width, controls in a bottom bar, thumbnail strip scrolls
  horizontally, notes open as a sheet. Upload/browse/delete work on touch.

## 13. Testing strategy

- Unit tests (Vitest) for validation: extension, MIME, empty file, oversized
  file, legacy `.ppt`, ZIP signature failures, safe filenames, note handling.
- A realistic `.pptx` fixture generated for tests (16:9, title, paragraphs,
  verse text, images, colored/transparent shapes, tables, two fonts,
  backgrounds, speaker notes, multiple slides).
- Browser QA: upload → library → open → navigate (buttons, keys, thumbnails,
  number jump) → fullscreen → black screen → notes → resume → rename → delete.
- Regression: existing test suite, lint, typecheck, production build.
- Deployment check: `next build` on the Vercel target; no native binaries.

## 14. Risks and limitations (documented to users)

- Object animations and morph transitions are flattened.
- Legacy `.ppt`, password-protected decks, and EMF/WMF artwork are unsupported.
- Decks are device-local; they do not sync between devices or browsers.
- Very large decks depend on device memory; the cap is 100 MB.
- Exact fonts may be unavailable; layout can shift slightly.

## 15. Implementation order

1. Rendering proof of concept with a realistic deck (this branch).
2. Storage + validation modules and tests.
3. Library page (upload, list, rename, delete, preview).
4. Viewer page (navigation, thumbnails, notes, fullscreen, black/pause).
5. Navigation entry point and responsive polish.
6. Documentation, full test suite, build, browser QA.
