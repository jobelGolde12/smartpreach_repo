'use client'
import { useEffect } from 'react'
export default function ServiceWorkerRegister() {
  useEffect(() => {
    // In development, actively unregister any previously registered service worker
    // and clear stale caches so HMR / Fast Refresh is never hidden behind SW cache.
    if (process.env.NODE_ENV !== 'production') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations?.().then((regs) => {
          regs.forEach((r) => r.unregister())
        })
        // Also clear CacheStorage left by old production SW
        if ('caches' in window) {
          caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)))
        }
      }
      return
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])
  return null
}
