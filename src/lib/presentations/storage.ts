'use client'

/**
 * Device-local presentation store.
 *
 * Slide decks never leave the browser: the original .pptx is kept as a Blob in
 * IndexedDB so there is no upload endpoint, no public URL, and no storage bill.
 * This mirrors the offline-Bible pattern already used by the app.
 */

export interface PresentationRecord {
  id: string
  title: string
  originalFileName: string
  /** Original PowerPoint file, kept verbatim. */
  file: Blob
  size: number
  slideCount: number
  /** Deck dimensions in CSS pixels, used to preserve aspect ratio. */
  width: number
  height: number
  /** Pre-rendered first slide, shown on the library card. */
  previewHtml: string
  previewCss: string
  /** 0-based slide to resume from. */
  lastSlide: number
  createdAt: number
  updatedAt: number
}

const DB_NAME = 'smartpreach-presentations'
const STORE_NAME = 'presentations'
const DB_VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Presentation storage is only available in the browser.'))
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('Could not open presentation storage.'))
    })
  }
  return dbPromise
}

function runRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Presentation storage request failed.'))
  })
}

export async function listPresentations(): Promise<PresentationRecord[]> {
  const db = await openDatabase()
  const records = await runRequest(
    db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll() as IDBRequest<PresentationRecord[]>,
  )
  return records.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function getPresentation(id: string): Promise<PresentationRecord | null> {
  const db = await openDatabase()
  const record = await runRequest(
    db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id) as IDBRequest<PresentationRecord | undefined>,
  )
  return record ?? null
}

export async function savePresentation(record: PresentationRecord): Promise<void> {
  const db = await openDatabase()
  await runRequest(db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(record))
}

export async function updatePresentation(
  id: string,
  patch: Partial<Pick<PresentationRecord, 'title' | 'lastSlide'>>,
): Promise<void> {
  const existing = await getPresentation(id)
  if (!existing) return
  await savePresentation({ ...existing, ...patch, updatedAt: Date.now() })
}

export async function deletePresentation(id: string): Promise<void> {
  const db = await openDatabase()
  await runRequest(db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).delete(id))
}

export function newPresentationId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `deck-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
