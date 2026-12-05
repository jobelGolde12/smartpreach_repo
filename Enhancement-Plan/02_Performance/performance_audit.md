# Performance Audit

## Route Analysis
- `/` (home): Client Component with complex state; multiple sequential fetches
- `/analytics`: Client Component; fetches analytics data with no caching
- `/settings`: Client Component; mostly static
- `/display/[id]`: Client Component; polls every 1.5s (good)
- `/api/verses`: No framework caching; external API dependency
- `/api/analytics`: Direct DB query; could use caching for aggregated data

## Client Bundle
- `lucide-react` targeted imports — OK
- `next/font/google` preloaded — OK
- Large component (`page.tsx`) at ~513 lines — could split

## Network Requests
- Bible API (`bible-api.com`) called for every search and verse fetch
- Translation API (`mymemory.translated.net`) called on language change
- Sync API polled at 1500ms — acceptable

## Database Queries
- `SELECT * FROM verses` in multiple locations
- Analytics queries aggregate over time ranges — acceptable
- No N+1 detected in current code (good)
