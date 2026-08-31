# Current Architecture Analysis

## Stack
- Next.js 16.1.1 (App Router, Turbopack)
- React 19.2.3
- TypeScript 5
- Tailwind CSS 4
- Turso (libsql/SQLite) via @libsql/client
- No external state management library
- Client-side analytics via custom abstraction

## Key Directories
- app/: Next.js App Router pages and API routes
- src/lib/: Utilities (bibleApi, searchEngine, turso, security, serverActions, analytics)
- src/components/: React components (mostly Client Components)
- src/hooks/: Custom hooks
- public/: Static assets (sw.js, manifest.json)

## Architecture Pattern
UI (Client Components) -> Server Actions / API Routes -> Turso DB / bible-api.com

## Issues Found
1. `app/page.tsx` is a massive Client Component ('use client') with complex state management
2. Multiple sequential database/API calls in page.tsx (handleVerseSelect, handleSearch)
3. No caching layer for API responses (bible-api.com calls use `cache: 'no-store'`)
4. Analytics is minimal (only search logging and display events)
5. Database queries use SELECT * instead of explicit columns
6. Rate limiting is in-memory (resets on restart, not distributed-safe)
7. Service worker exists but could be optimized
8. No structured event taxonomy for analytics
