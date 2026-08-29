# Components

**Status:** Active  
**Last Reviewed:** 2026-08-29  

| Component | Path | Role |
|-----------|------|------|
| SearchBar | `src/components/SearchBar.tsx` | Search form |
| VerseDisplay | `src/components/VerseDisplay.tsx` | Main verse + fullscreen |
| LeftSidebar | `src/components/LeftSidebar.tsx` | Menu + navigator host |
| BibleNavigatorContent | `src/components/BibleNavigatorContent.tsx` | Book/chapter/verse browser |
| VerseSidebar | `src/components/VerseSidebar.tsx` | Results + suggestions |
| MobileBottomNavigation | `src/components/MobileBottomNavigation.tsx` | Mobile tabs |
| ThemeProvider | `src/components/ThemeProvider.tsx` | Theme context |

Largest candidates for split: VerseDisplay, page-level composition.
