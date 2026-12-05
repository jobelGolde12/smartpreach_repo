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

Added a development mode check to skip service worker registration in non-production environments **and actively unregister/clear any stale SW + CacheStorage** left from previous production runs:

```tsx
useEffect(() => {
  if (process.env.NODE_ENV !== 'production') {
    navigator.serviceWorker.getRegistrations?.().then(regs => regs.forEach(r => r.unregister()))
    caches.keys().then(keys => keys.forEach(k => caches.delete(k)))
    return
  }
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}, [])
```

### 2. Service Worker Fetch Strategy (`public/sw.js`)

- **Never intercept HMR:** `/_next/webpack-hmr` and `/_next/static/webpack` bypass the SW entirely.
- **Localhost network-first:** `isLocalhost` check uses **network-first** for all requests on `localhost`/`127.0.0.1` so dev bundles are never served from cache.
- Bumped `CACHE_VERSION` to `v4` (`APP_CACHE` to `v4`) to force cache invalidation.

### 3. Next.js Headers (`next.config.ts`)

Disabled the `Cache-Control: public, max-age=31536000, immutable` header for `js/css/woff2` in development — it caused browsers to keep stale HMR bundles. Now only sent when `NODE_ENV === 'production'`.

### 4. Duplicate Dev Servers & Stale Build Artifacts

Found **two concurrent `next-server` processes** on `:3000` and `:3001` (old production build in `.next` from `next build`). Fixed by:
```bash
pkill -9 node; rm -rf .next
```
and ensuring only **one** `npm run dev` is running (verified via `ss -tlnp | grep 3000`).

### 5. Cleared Stale Build Artifacts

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
# Start development server (recommended) — single instance on :3000
npm run dev

# If HMR seems stuck or port is busy: clean + restart
npm run dev:clean   # rm -rf .next && next dev
# or manually:
pkill -9 node; rm -rf .next; npm run dev

# Build for production
npm run build

# Start production server (NOT for development)
npm run start
```

## Files Changed

| File | Change |
|------|--------|
| `src/components/ServiceWorkerRegister.tsx` | Skip SW in dev + actively unregister + clear CacheStorage |
| `public/sw.js` | Bypass HMR, network-first for localhost; bumped to v4 |
| `next.config.ts` | Disable immutable Cache-Control in development |
| `package.json` | Added `dev:clean` script |
| `.next/` | Cleared stale production build artifacts |
| Dev processes | Ensured single `next dev` instance (killed duplicates on :3000/:3001) |
