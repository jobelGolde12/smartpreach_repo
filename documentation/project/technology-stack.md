# Technology Stack

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## Runtime & Framework

| Technology | Version (from package.json) | Role |
|------------|------------------------------|------|
| Next.js | 16.1.1 | App Router, API routes, SSR/SSG capabilities |
| React | 19.2.3 | UI |
| React DOM | 19.2.3 | Rendering |
| TypeScript | ^5 | Types (strict mode enabled) |
| Node | 18+ (per README) | Runtime |

---

## Styling

| Technology | Version | Role |
|------------|---------|------|
| Tailwind CSS | ^4 | Utility CSS |
| `@tailwindcss/postcss` | ^4 | PostCSS integration |
| CSS variables | — | Theme tokens in `globals.css` |
| next/font (Geist) | — | Google fonts via Next |

---

## Data & External Services

| Technology | Version / Endpoint | Role |
|------------|--------------------|------|
| `@libsql/client` | ^0.17.0 | Turso / SQLite client |
| bible-api.com | HTTPS | KJV verse content |
| MyMemory Translated API | HTTPS | English → Tagalog |
| Ollama (optional) | localhost:11434 | Local LLM for suggestions |

---

## UI Utilities

| Package | Version | Role |
|---------|---------|------|
| lucide-react | ^0.562.0 | Icons |

---

## Tooling

| Package | Role |
|---------|------|
| eslint + eslint-config-next | Linting |
| @types/node, @types/react, @types/react-dom | Types |

Scripts in `package.json`:

- `dev` — `next dev`
- `build` — `next build`
- `start` — `next start`
- `lint` — `eslint`

No test runner, prettier config, or husky hooks in package.json.

---

## Environment Variables (Documented, Not Values)

From README and code references:

| Variable | Purpose |
|----------|---------|
| `TURSO_DATABASE_URL` | libSQL URL or `file:local.db` |
| `TURSO_AUTH_TOKEN` | Turso auth (optional for local file) |
| `NEXT_PUBLIC_SITE_URL` | Base URL for robots/sitemap (fallback hard-coded) |
| Ollama URL/model | Used in AI route (env or defaults — **Needs Verification** of exact env names in ai-suggestions) |

**Do not commit real secrets.** `.env*` is gitignored. **`.env.example` is missing** from the repository.

---

## Related

- [Dependencies](dependencies.md)
- [Security — Environment and Secrets](../security/environment-and-secrets.md)
