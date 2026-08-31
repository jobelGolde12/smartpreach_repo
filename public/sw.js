const CACHE_VERSION = 'smartpreach-v4'
const BIBLE_CACHE = 'smartpreach-bible-v1'
const APP_CACHE = 'smartpreach-app-v4'
const APP_ASSETS = ['/', '/settings', '/analytics', '/manifest.json']

// Install: pre-cache app shell
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(APP_CACHE)
      .then(c => c.addAll(APP_ASSETS))
      .then(() => self.skipWaiting())
  )
})

// Activate: clean old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== APP_CACHE && k !== BIBLE_CACHE).map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  )
})

// Fetch strategy:
// - /api/bible-download/* → network-first (for batch downloads)
// - /api/verses/* → network-first with cache fallback
// - Static assets → cache-first in production, network-first in development
// - Everything else → network-first with cache fallback
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)

  // Skip non-GET requests
  if (e.request.method !== 'GET') return

  // NEVER intercept Next.js HMR / Fast Refresh requests — let them go directly to dev server
  if (url.pathname.startsWith('/_next/webpack-hmr') || url.pathname.startsWith('/_next/static/webpack') || url.searchParams.has('hmr')) {
    return
  }

  // Bible download endpoint: network-first, store in bible cache
  if (url.pathname.startsWith('/api/bible-download')) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(BIBLE_CACHE).then(c => c.put(e.request, copy))
          }
          return res
        })
        .catch(() => caches.match(e.request))
    )
    return
  }

  // Bible API and verse requests: network-first with cache fallback
  if (url.pathname.startsWith('/api/verses') || url.hostname === 'bible-api.com') {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(BIBLE_CACHE).then(c => c.put(e.request, copy))
          }
          return res
        })
        .catch(() => caches.match(e.request))
    )
    return
  }

  // Detect development mode: if the URL contains hot-reload markers
  // or the origin is localhost, always go network-first for everything.
  const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
  if (isLocalhost) {
    // Development: network-first for ALL requests to ensure fast refresh works
    e.respondWith(
      fetch(e.request)
        .then(res => {
          // Still cache bible data for offline support
          if (res.ok && url.pathname.startsWith('/api/')) {
            const copy = res.clone()
            caches.open(BIBLE_CACHE).then(c => c.put(e.request, copy))
          }
          return res
        })
        .catch(() => caches.match(e.request))
    )
    return
  }

  // Production: Static assets (JS, CSS, fonts, images): cache-first
  if (url.pathname.match(/\.(js|css|woff2|woff|ttf|eot|svg|png|jpg|ico)$/)) {
    e.respondWith(
      caches.match(e.request).then(cached =>
        cached || fetch(e.request).then(res => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(APP_CACHE).then(c => c.put(e.request, copy))
          }
          return res
        })
      )
    )
    return
  }

  // Production: App pages: network-first with cache fallback
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && url.pathname.startsWith('/')) {
          const copy = res.clone()
          caches.open(APP_CACHE).then(c => c.put(e.request, copy))
        }
        return res
      })
      .catch(() => caches.match(e.request))
  )
})

// Listen for messages from the main thread
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
  if (e.data && e.data.type === 'CLEAR_BIBLE_CACHE') {
    caches.delete(BIBLE_CACHE).then(() => {
      self.clients.matchAll().then(clients => {
        clients.forEach(c => c.postMessage({ type: 'BIBLE_CACHE_CLEARED' }))
      })
    })
  }
})
