# Welcome page (`/welcome`)

Branch: `add/welcome-page`. A public front door for SmartPreach.

Decision: a **new route**, `/welcome`. `/` stays the working app. A browser's first
visit to `/` is redirected to `/welcome` (cookie `sp_welcomed`, set by the welcome page,
one year). Configured in `next.config.ts`; Playwright starts with the cookie set.

Documents: 01 analysis, 02 content, 03 design, 04 journey, 05 components,
06 responsive, 07 animation, 08 accessibility, 09 performance, 10 verification,
11 reference analysis, 12 hero image art direction, 15 hero recomposition,
16 verse reveal, 17 pointer interaction, 18 mobile interaction, 19 animation performance,
20 visual verification.

## Files
Create: `app/welcome/page.tsx`, `src/components/welcome/{VerseConsole,SpokenReference,PulpitToScreen}.tsx`,
`src/components/welcome/welcome.module.css`, `src/components/welcome/verses.ts`,
`public/welcome/hero-cutout{,-600}.webp` and the PNG master
Modify: `app/page.tsx` (one menu link), `app/sitemap.ts` (one entry)
Reuse: `normalizeSpokenReference`, `TRANSLATIONS`, Geist fonts, theme provider, lucide-react
Do not modify: API routes, database, server actions, service worker, shared components
