'use client'
import { useEffect } from 'react'
export default function ServiceWorkerRegister() {
  useEffect(() => {
    // Skip service worker registration in development to prevent
    // stale cached assets from hiding code changes (hot reload / fast refresh).
    if (process.env.NODE_ENV !== 'production') return

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])
  return null
}
