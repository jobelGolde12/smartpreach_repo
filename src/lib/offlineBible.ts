// Offline Bible cache using IndexedDB (lightweight wrapper, no external dep)
const DB_NAME = 'smartpreach-offline'
const STORE = 'verses'
const META = 'meta'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'reference' })
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: 'key' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function hydrateOfflineBible(verses: { reference: string; book: string; chapter: number; verse: number; text: string }[]) {
  const db = await openDB()
  const tx = db.transaction([STORE, META], 'readwrite')
  const store = tx.objectStore(STORE)
  for (const v of verses) store.put(v)
  tx.objectStore(META).put({ key: 'lastUpdated', value: Date.now() })
  tx.objectStore(META).put({ key: 'count', value: verses.length })
  await new Promise<void>((res, rej) => { tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error) })
}

export async function getVerseOffline(reference: string) {
  const db = await openDB()
  return new Promise<Record<string, unknown> | undefined>((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(reference)
    req.onsuccess = () => resolve(req.result as Record<string, unknown> | undefined)
    req.onerror = () => reject(req.error)
  })
}

export async function searchOffline(term: string, limit = 20) {
  const db = await openDB()
  return new Promise<Record<string, unknown>[]>((resolve, reject) => {
    const results: Record<string, unknown>[] = []
    const lower = term.toLowerCase()
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor()
    req.onsuccess = () => {
      const cursor = req.result
      if (!cursor) { resolve(results); return }
      const val = cursor.value as { text: string; reference: string }
      if (val.text.toLowerCase().includes(lower) || val.reference.toLowerCase().includes(lower)) {
        results.push(cursor.value)
        if (results.length >= limit) { resolve(results); return }
      }
      cursor.continue()
    }
    req.onerror = () => reject(req.error)
  })
}

export async function getCacheMeta() {
  const db = await openDB()
  return new Promise<{ lastUpdated: number | null; count: number }>((resolve) => {
    const tx = db.transaction(META, 'readonly')
    const a = tx.objectStore(META).get('lastUpdated')
    const b = tx.objectStore(META).get('count')
    let lastUpdated: number | null = null; let count = 0
    a.onsuccess = () => { lastUpdated = (a.result?.value as number) || null }
    b.onsuccess = () => { count = (b.result?.value as number) || 0; resolve({ lastUpdated, count }) }
    a.onerror = () => resolve({ lastUpdated: null, count: 0 })
  })
}

export async function clearOfflineBible() {
  const db = await openDB()
  const tx = db.transaction([STORE, META], 'readwrite')
  tx.objectStore(STORE).clear()
  tx.objectStore(META).clear()
  await new Promise<void>((res) => { tx.oncomplete = () => res() })
}

export async function getCacheSizeEstimate(): Promise<string> {
  try {
    if ((navigator as unknown as { storage?: { estimate: () => Promise<{ usage?: number }> } }).storage?.estimate) {
      const e = await navigator.storage.estimate()
      const bytes = e.usage || 0
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
      return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    }
  } catch {}
  const m = await getCacheMeta()
  return `${m.count} verses`
}
