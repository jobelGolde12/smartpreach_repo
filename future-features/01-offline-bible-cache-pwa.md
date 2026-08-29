# 01 – Offline Bible Cache & PWA Hardening

## Title & Executive Summary

**Offline Bible Cache & Progressive Web App Hardening** ensures Smart Preach remains fully usable during live services even when network connectivity is poor or absent. Pastors frequently preach in venues with unreliable Wi-Fi; a dropped connection currently breaks verse lookup via bible-api.com. This feature adds a local KJV (and optionally other) Bible dataset, service-worker caching, installable PWA behavior, and graceful degradation so the core presentation flow never fails mid-sermon.

**Problem solved:** Network dependency during live preaching → risk of blank screens or failed searches.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want the app to work offline (or on flaky networks) so that I can still search, navigate, and display Bible verses during a service without interruption.

**Acceptance Criteria**
- [ ] App can be installed as a PWA on desktop and mobile (manifest + service worker).
- [ ] Core KJV text for all 66 books is available offline after first successful load or explicit “Download Bible” action.
- [ ] Search by reference and by keyword continues to function offline using the local cache.
- [ ] When online, the app prefers fresh API data but falls back to cache within 300 ms of network failure.
- [ ] A clear offline indicator appears in the UI; no silent failures.
- [ ] Cache size and last-updated timestamp are visible in Settings.
- [ ] “Clear offline data” and “Update offline Bible” actions exist and work.
- [ ] Lighthouse PWA score ≥ 90 on production build.
- [ ] Works in Chrome, Edge, Safari (iOS limited service-worker constraints documented).

## Technical Architecture & Strategy

### Target files / directories
- `public/manifest.json` (enhance)
- `public/sw.js` or `app/sw.ts` + next-pwa / Serwist integration
- `src/lib/bibleData.ts` (expand with full offline corpus or load from static JSON)
- `src/lib/offlineBible.ts` (new – IndexedDB / Cache Storage helpers)
- `src/lib/bibleApi.ts` (add offline-first fetch layer)
- `app/settings/page.tsx` (cache management UI)
- `src/components/OfflineBanner.tsx` (new)
- `next.config.ts` (PWA plugin / headers)

### Required APIs / schema / integrations
- No new external API required for KJV offline (static JSON or SQLite dump).
- Optional: Turso table `offline_cache_meta` for version tracking if multi-device.
- IndexedDB (idb or native) for verse storage + FTS-like indexes.
- Service Worker via Serwist / Workbox or manual.

### Component breakdown
- **Frontend:** OfflineBanner, Settings cache panel, install prompt component.
- **Backend / lib:** `getVerseOffline`, `searchOffline`, cache hydration logic.
- **State:** `useOnlineStatus` hook + React context for connectivity.
- **Data:** Static `/public/bible/kjv.json` (or chunked by book) + IndexedDB mirror.

## Step-by-Step Implementation Guide

1. Audit current `manifest.json` and add `display: standalone`, icons, `start_url`, `scope`, `theme_color`.
2. Choose PWA strategy (Serwist recommended for Next.js App Router) and register service worker in `app/layout.tsx` or dedicated client component.
3. Source or generate a complete KJV JSON (public domain) structured as `{ books: [{ name, chapters: [{ verses: [...] }] }] }`.
4. Create `src/lib/offlineBible.ts` with:
   - `hydrateOfflineBible()` – download & store in IndexedDB.
   - `getVerseByRef(book, chapter, verse)`
   - `searchKeyword(term, limit)`
5. Wrap `bibleApi.ts` fetch functions with offline-first logic: try network → on failure or timeout use IndexedDB.
6. Add `useOnlineStatus` hook (navigator.onLine + online/offline events).
7. Build `OfflineBanner` that shows when offline or when using cache.
8. Extend Settings page with cache status, download progress, clear/update buttons.
9. Implement background sync or “Update offline Bible” that re-fetches and replaces IndexedDB data.
10. Test airplane-mode flows, install prompts, and Lighthouse PWA audit; document iOS Safari limitations.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Large payload (full KJV ~4–5 MB compressed) | Chunk by book; progressive download; show progress bar. |
| IndexedDB quota exceeded on low-end devices | Offer “lite” mode (most-used books only); monitor usage. |
| Stale cache after Bible text corrections | Version the dataset; force update when version mismatches. |
| Service worker caching incorrect HTML/JS | Strict cache strategies (network-first for app shell, cache-first for Bible data). |
| iOS PWA quirks | Document limitations; ensure core offline path works without SW if needed. |
| Security of cached content | Only cache public-domain text; never cache private notes in shared SW cache. |
