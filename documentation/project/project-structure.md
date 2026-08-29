# Project Structure

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Based On:** Current Codebase Analysis  

---

## Root Layout

```
smartpreach_repo/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── ai-suggestions/route.ts
│   │   ├── translate/route.ts
│   │   └── verses/route.ts
│   ├── settings/page.tsx
│   ├── error.tsx
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   ├── loading.tsx
│   ├── not-found.tsx
│   ├── page.tsx                  # Main home (client)
│   ├── robots.ts
│   └── sitemap.ts
├── public/                       # Static assets + PWA-ish manifest
│   ├── manifest.json
│   └── *.svg
├── src/
│   ├── components/               # UI components
│   │   ├── BibleNavigatorContent.tsx
│   │   ├── LeftSidebar.tsx
│   │   ├── MobileBottomNavigation.tsx
│   │   ├── SearchBar.tsx
│   │   ├── ThemeProvider.tsx
│   │   ├── VerseDisplay.tsx
│   │   └── VerseSidebar.tsx
│   └── lib/                      # Shared logic
│       ├── bibleApi.ts
│       ├── bibleData.ts
│       ├── security.ts
│       ├── serverActions.ts
│       └── turso.ts
├── documentation/                # This documentation system
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tsconfig.json
├── .gitignore
├── OBJECTIVE.md
├── README.md
└── TODO.md
```

---

## Path Alias

`tsconfig.json` maps `@/*` → `./src/*`. Imports use `@/components/...` and `@/lib/...`.

---

## Notable Absences

| Expected in many Next apps | Present? |
|----------------------------|----------|
| `.env.example` | No |
| `tests/` or `*.test.ts` | No |
| `Dockerfile` / docker-compose | No |
| `.github/workflows` | No |
| `middleware.ts` | No |
| Prisma/Drizzle schema files | No (raw SQL in turso.ts) |
| `hooks/` directory | No (hooks inline in components) |
| `types/` directory | No (types colocated in lib) |

---

## File Size / Complexity Notes

Approximate line counts (application code):

| File | ~Lines |
|------|--------|
| `app/page.tsx` | 304 |
| `VerseDisplay.tsx` | 339 |
| `bibleApi.ts` | 246 |
| `settings/page.tsx` | 236 |
| `BibleNavigatorContent.tsx` | 216 |
| `LeftSidebar.tsx` | 211 |
| `VerseSidebar.tsx` | 197 |
| `serverActions.ts` | 154 |
| `ai-suggestions/route.ts` | 143 |
| `verses/route.ts` | 121 |
| `turso.ts` | 115 |

Largest UI surface areas: `VerseDisplay` and `page.tsx` (candidates for future splits).

---

## Related Documentation

- [Architecture](architecture.md)
- [Components](../frontend/components.md)
- [Dependencies](dependencies.md)
