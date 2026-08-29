# Frontend Architecture

**Status:** Active  
**Last Reviewed:** 2026-08-29  

- Client-heavy App Router pages.  
- State lifted to `app/page.tsx` for home.  
- Theme via React context (`ThemeProvider`).  
- Layout: header + optional left/right sidebars + main + mobile bottom nav.  
- Styling: Tailwind v4 utilities + CSS variables for theme tokens.  

No Redux/Zustand; no React Query (fetch via native `fetch` in handlers).
