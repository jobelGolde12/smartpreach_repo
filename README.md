# SmartPreach

Instant Bible verse search and display for live church preaching. Pastors type a keyword or reference — the verse appears immediately, presentation-ready for the congregation.

## Overview

SmartPreach solves a specific problem: during live services, pastors need to find and display Bible verses quickly without fumbling through apps or slides. The app provides instant search, a clean presentation display, and offline resilience so the service runs smoothly regardless of network conditions.

**Built for:** pastors, worship leaders, and church technical teams.

### How it works

```text
Pastor types "John 3:16" or "love"
        ↓
App searches locally, then bible-api.com
        ↓
Verse displays full-screen, presentation-ready
        ↓
Congregation sees large, readable text
```

## Features

### Core

- **Live verse search** — search by verse reference (`John 3:16`), keyword (`love`, `faith`), or phrase (`"so loved"`)
- **Presentation display** — large, readable verse display with smooth transitions, designed for projection
- **Fullscreen mode** — one-click presentation layout for congregation viewing
- **Multiple translations** — KJV, WEB, BBE, OEB with parallel view support
- **Debounced search** — 300ms delay for smooth typing experience

### Organization

- **Favorites** — save verses for quick access
- **Collections & tags** — group verses into named collections with custom tags
- **Verse playlists** — create ordered verse sequences for sermon series
- **Sermon outlines** — build hierarchical sermon notes with linked verses

### Presentation

- **Multi-device sync** — control the display from a phone while projecting on a separate screen
- **Voice search** — hands-free verse lookup via speech recognition
- **Keyboard shortcuts** — `/` to search, `?` for help, `[`/`]` for prev/next verse

### Intelligence

- **AI verse suggestions** — optionally integrates with OpenRouter for contextual verse recommendations; the model is configurable and falls back to curated suggestions when unavailable
- **Ranked search** — full-text search with scoring, phrase matching, and prefix support
- **Spoken reference parsing** — converts "John three sixteen" to `John 3:16`

### Reliability

- **Offline Bible cache** — download the full KJV Bible for offline use via IndexedDB
- **Service worker** — caches assets and API responses for reliable offline access
- **Offline banner** — indicates network status to the user

### Insights

- **Analytics dashboard** — track most-used verses, top search queries, and usage by book
- **CSV export** — download analytics data for external analysis

### Accessibility

- Skip-to-content link
- ARIA live regions for screen readers
- Focus-visible styles and reduced-motion support
- Resizable sidebars with keyboard-accessible drag handles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 (strict mode) |
| UI | React 19, Tailwind CSS 4 |
| Database | Turso (libSQL/SQLite) via `@libsql/client` |
| Bible API | [bible-api.com](https://bible-api.com) |
| Translation | [MyMemory API](https://mymemory.translated.net) |
| Icons | lucide-react |
| Testing | Vitest |
| Linting | ESLint 9 (Next.js core-web-vitals + TypeScript) |
| AI (optional) | OpenRouter (configurable model) |

## Requirements

- **Node.js** 18+ (verified with Node 20 in CI)
- **npm** (or yarn/pnpm/bun)
- **Turso account** (free tier works) — required for the database

## Installation

```bash
git clone https://github.com/jobelGolde12/smartpreach_repo.git
cd smartpreach
npm install
```

Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials (see [Environment Configuration](#environment-configuration)).

## Environment Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `TURSO_DATABASE_URL` | Yes | Turso database URL (`libsql://…`); local file databases are not supported |
| `TURSO_AUTH_TOKEN` | Yes | Turso auth token |
| `OPENROUTER_API_KEY` | No | OpenRouter API key; AI suggestions fall back to curated results when unset |
| `OPENROUTER_MODEL` | No | Any OpenRouter model ID (default: `openai/gpt-4o-mini`) |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL for SEO (default: `https://smartpreach.app`) |

**Database configuration:**

```env
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your-token
```

Get Turso credentials at [turso.tech](https://turso.tech) (free tier available).

### Database schema and starter data

Apply the schema and seed the starter KJV verses (both commands are idempotent and non-destructive):

```bash
npm run db:schema
npm run db:seed
```

The schema lives in `scripts/turso/schema.sql` and the seed data in `scripts/turso/seed.sql`. The app also creates any missing tables on first request.

## Running the Project

### Development

```bash
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

## Available Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server with Turbopack |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest test suite |

## Project Structure

```text
smartpreach/
├── app/                          # Next.js App Router pages and API
│   ├── page.tsx                  # Main application page
│   ├── layout.tsx                # Root layout with metadata, fonts, theme
│   ├── loading.tsx               # Loading UI
│   ├── error.tsx                 # Error boundary
│   ├── not-found.tsx             # 404 page
│   ├── globals.css               # Global styles, resize handles, a11y
│   ├── api/
│   │   ├── verses/route.ts       # Verse search & save endpoints
│   │   ├── analytics/route.ts    # Usage analytics
│   │   ├── ai-suggestions/route.ts  # AI-powered verse suggestions
│   │   ├── translate/route.ts    # Translation (English → Tagalog)
│   │   ├── bible-download/route.ts   # Batch Bible download for offline
│   │   └── sync/route.ts         # Multi-device presentation sync
│   ├── settings/page.tsx         # App settings
│   ├── analytics/page.tsx        # Analytics dashboard
│   └── display/[id]/page.tsx     # Presentation display (multi-device)
├── src/
│   ├── components/               # React components
│   │   ├── SearchBar.tsx         # Search input with debouncing
│   │   ├── VerseDisplay.tsx      # Main verse display with fullscreen
│   │   ├── VerseSidebar.tsx      # Right sidebar: search results, collections
│   │   ├── LeftSidebar.tsx       # Left sidebar: navigation, sermons, playlists
│   │   ├── TranslationSelector.tsx
│   │   ├── VoiceSearchButton.tsx
│   │   ├── SermonOutline.tsx     # Sermon outline editor
│   │   ├── PlaylistPanel.tsx     # Verse playlist management
│   │   ├── CollectionsPanel.tsx  # Collections & tags
│   │   ├── ShortcutHelpModal.tsx # Keyboard shortcut reference
│   │   ├── OfflineBanner.tsx     # Network status indicator
│   │   ├── ServiceWorkerRegister.tsx
│   │   ├── MobileBottomNavigation.tsx
│   │   ├── ThemeProvider.tsx
│   │   └── PreferencesProvider.tsx
│   ├── hooks/                    # Custom React hooks
│   │   ├── useKeyboardShortcuts.ts
│   │   ├── useResizableSidebar.ts
│   │   ├── useSpeechRecognition.ts
│   │   ├── useSidebarState.ts
│   │   └── useOnlineStatus.ts
│   └── lib/                      # Utilities and services
│       ├── bibleApi.ts           # bible-api.com integration
│       ├── bibleData.ts          # Bible book metadata (66 books)
│       ├── searchEngine.ts       # Ranked full-text search
│       ├── translations.ts       # Translation metadata
│       ├── turso.ts              # Database client & schema
│       ├── serverActions.ts      # Server actions for all CRUD
│       ├── offlineBible.ts       # IndexedDB offline Bible cache
│       ├── analytics.ts          # Client-side analytics helpers
│       └── security.ts           # Input sanitization & rate limiting
├── public/                       # Static assets
│   ├── sw.js                     # Service worker
│   └── manifest.json             # PWA manifest
├── __tests__/                    # Test suite
│   ├── features.test.ts          # Feature integration tests
│   └── security.test.ts          # Security helper tests
├── docs/                         # Documentation
├── future-features/              # Feature specifications (10 planned)
├── .github/workflows/ci.yml     # GitHub Actions CI
└── next.config.ts                # Next.js configuration
```

## Architecture

```text
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ React UI │  │ Service  │  │ IndexedDB     │  │
│  │ (Next.js)│  │ Worker   │  │ (Offline Bible)│  │
│  └────┬─────┘  └────┬─────┘  └───────┬───────┘  │
│       │              │                │           │
└───────┼──────────────┼────────────────┼───────────┘
        │              │                │
        ▼              ▼                │
┌─────────────────────────────┐        │
│     Next.js Server          │        │
│  ┌───────────────────────┐  │        │
│  │ API Routes            │  │        │
│  │ /api/verses           │  │        │
│  │ /api/analytics        │  │        │
│  │ /api/ai-suggestions   │  │        │
│  │ /api/translate        │  │        │
│  │ /api/bible-download   │  │        │
│  │ /api/sync             │  │        │
│  └───────┬───────────────┘  │        │
│          │                  │        │
│  ┌───────▼───────────────┐  │        │
│  │ Server Actions        │  │        │
│  │ (CRUD, Analytics)     │  │        │
│  └───────┬───────────────┘  │        │
└──────────┼──────────────────┘        │
           │                           │
     ┌─────▼─────┐              ┌──────▼──────┐
     │  Turso    │              │ bible-api   │
     │ (SQLite)  │              │ .com        │
     └───────────┘              └─────────────┘
```

## API Reference

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/verses?q=...&translation=kjv` | Search verses (reference, keyword, or phrase) |
| `POST` | `/api/verses` | Save displayed verses to database |
| `GET` | `/api/analytics?days=30` | Fetch usage analytics |
| `POST` | `/api/ai-suggestions` | Get AI-powered verse suggestions |
| `POST` | `/api/translate` | Translate verse text (English → Tagalog) |
| `GET` | `/api/bible-download?translation=kjv&chunk=5` | Batch download Bible books for offline |
| `POST` | `/api/sync` | Create/update presentation sync session |
| `GET` | `/api/sync?id=...` | Get current presentation session state |

All endpoints include input sanitization and rate limiting (30–60 requests/minute per IP).

## Database

Uses **Turso** (libSQL/SQLite). Tables are auto-created on first request.

| Table | Purpose |
|-------|---------|
| `verses` | Stored verses with reference, text, translation |
| `search_logs` | Search query history with result counts |
| `favorites` | User-bookmarked verses |
| `collections` | Named verse groupings |
| `collection_verses` | Verses within collections (many-to-many) |
| `tags` | Custom tags for verses |
| `verse_tags` | Tag-verse associations |
| `sermons` | Sermon metadata (title, date, series) |
| `outline_points` | Hierarchical sermon outline nodes |
| `playlists` | Ordered verse sequences |
| `playlist_items` | Verses within playlists |
| `presentation_sessions` | Multi-device sync sessions |
| `usage_events` | Analytics event log |
| `offline_cache_meta` | Offline cache metadata |

## Testing

```bash
npm test
```

Runs the Vitest test suite covering:
- All 10 feature modules (integration tests)
- Security helpers (sanitization, validation, rate limiting)
- Search engine (ranking, phrase matching, filters)
- Component compilation checks
- Database schema verification

## Code Quality

```bash
npm run lint        # ESLint (core-web-vitals + TypeScript rules)
npm run build       # Production build (catches type errors)
```

CI runs on every push/PR to `main`: lint → build → test.

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import the repository at [vercel.com/new](https://vercel.com/new)
3. Set environment variables in the Vercel dashboard
4. Deploy — Vercel auto-detects Next.js

### Self-hosted

```bash
npm run build
npm run start      # Starts on port 3000
```

Ensure `TURSO_DATABASE_URL` points to a reachable Turso database and `TURSO_AUTH_TOKEN` is set.

## Security

- All user input is sanitized (control characters stripped, length-limited)
- Input validation via regex (no script injection)
- Rate limiting on all API endpoints (token bucket, per-IP)
- Security headers: CSP, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection
- `poweredByHeader` disabled
- Never commit `.env` files — use `.env.example` as the template

## Roadmap

All 10 planned features are specified in `future-features/`. Implementation status:

| # | Feature | Status |
|---|---------|--------|
| 01 | Offline Bible Cache & PWA | Implemented |
| 02 | Multi-Translation + Parallel View | Implemented |
| 03 | Sermon Outline & Notes | Implemented |
| 04 | Verse Playlist / Sermon Series | Implemented |
| 05 | Multi-Device Presentation Sync | Implemented |
| 06 | Advanced Full-Text Search | Implemented |
| 07 | Keyboard Shortcuts & Accessibility | Implemented |
| 08 | Favorites, Collections & Tags | Implemented |
| 09 | Voice Search & Hands-Free | Implemented |
| 10 | Pastor Analytics Dashboard | Implemented |

## License

MIT
