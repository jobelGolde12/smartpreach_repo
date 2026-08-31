# Code Changes Not Reflecting in Development Server

## Root Cause

The **service worker** (`public/sw.js`) was caching static assets (JS, CSS, fonts, images) with a **cache-first strategy**. When Next.js recompiled bundles during development, the browser continued serving old cached versions from the service worker instead of fetching the new ones from the dev server.

Additionally, the `.next` directory contained a **stale production build** (from `next build`), which could be served if `next start` was accidentally used instead of `next dev`.

### The Caching Chain That Caused the Problem

```
Source code edited
       ↓
Next.js recompiles new JS/CSS bundles
       ↓
Browser requests updated files
       ↓
Service worker intercepts the request
       ↓
Service worker serves OLD cached version (cache-first for static assets)
       ↓
Browser displays stale content — changes never appear
```

## Symptoms

- Code changes made to source files were not visible in the browser
- Even full page refreshes showed old content
- Restarting the dev server did not always fix the issue
- The problem persisted across multiple development sessions

## How It Was Diagnosed

1. **Confirmed correct project directory** — only one `smartpreach` project exists in the apps folder
2. **Checked running processes** — no duplicate Next.js servers were running
3. **Inspected `.next` directory** — found a stale production build with `export-marker.json` and `prerender-manifest.json`
4. **Found service worker** — discovered `public/sw.js` and `public/manifest.json` (PWA configuration)
5. **Analyzed `sw.js` caching strategy** — identified cache-first strategy for static assets as the root cause
6. **Verified service worker registration** — confirmed `ServiceWorkerRegister.tsx` was registering the SW on page load

## Permanent Fix

### 1. Service Worker Registration (`src/components/ServiceWorkerRegister.tsx`)

Added a development mode check to skip service worker registration in non-production environments:

```tsx
useEffect(() => {
  // Skip service worker registration in development to prevent
  // stale cached assets from hiding code changes (hot reload / fast refresh).
  if (process.env.NODE_ENV !== 'production') return

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }
}, [])
```

### 2. Service Worker Fetch Strategy (`public/sw.js`)

Updated the service worker to use **network-first** strategy for all requests when running on localhost:

```javascript
const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
if (isLocalhost) {
  // Development: network-first for ALL requests to ensure fast refresh works
  e.respondWith(
    fetch(e.request)
      .then(res => { ... })
      .catch(() => caches.match(e.request))
  )
  return
}
```

Bumped `CACHE_VERSION` from `v2` to `v3` to force cache invalidation for existing users.

### 3. Cleared Stale Build Artifacts

Removed the stale `.next` directory containing a production build:
```bash
rm -rf .next
```

## Prevention

1. **Always use `npm run dev`** (which runs `next dev`) for development — never `next start` during development
2. **If hot reload stops working**, check if a service worker is active:
   - Open DevTools → Application → Service Workers
   - Unregister any stale service workers
   - Clear site data (Cache Storage)
3. **After pulling changes**, if something seems off, clear the `.next` cache:
   ```bash
   rm -rf .next && npm run dev
   ```
4. **The service worker will only register in production** (`NODE_ENV=production`), so development is always unaffected

## Development Commands

```bash
# Start development server (recommended)
npm run dev

# Build for production
npm run build

# Start production server (NOT for development)
npm run start
```

## Files Changed

| File | Change |
|------|--------|
| `src/components/ServiceWorkerRegister.tsx` | Skip SW registration in dev mode |
| `public/sw.js` | Network-first for localhost; bumped cache version |
| `.next/` | Cleared stale production build artifacts |
