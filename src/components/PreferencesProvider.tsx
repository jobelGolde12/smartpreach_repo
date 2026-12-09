'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
  type Preferences,
} from '@/lib/typography'

const STORAGE_KEY = 'preferences'

/**
 * Preferences are a small external store so that:
 * - the first client render during hydration matches the server,
 * - localStorage values (and cross-tab changes) apply without an effect,
 * - every setter writes through to storage in the same tick.
 */
let cachedPreferences: Preferences | null = null
const listeners = new Set<() => void>()

function readPreferences(): Preferences {
  let next: Preferences = { ...DEFAULT_PREFERENCES }

  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : null
    next = normalizePreferences(parsed)

    // Users who picked a translation before this preference existed should
    // keep their choice instead of being reset to the default.
    if (!parsed || parsed.defaultTranslation === undefined) {
      const storedTranslation = localStorage.getItem('translation')
      if (storedTranslation) {
        next = normalizePreferences({ ...next, defaultTranslation: storedTranslation })
      }
    }
  } catch {
    // Storage may be unavailable or hold malformed JSON; defaults are safe.
  }

  return next
}

function getSnapshot(): Preferences {
  if (!cachedPreferences) cachedPreferences = readPreferences()
  return cachedPreferences
}

function getServerSnapshot(): Preferences {
  return DEFAULT_PREFERENCES
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === 'translation') {
      cachedPreferences = null
      onStoreChange()
    }
  }
  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener('storage', onStorage)
  }
}

function commitPreferences(next: Preferences, persist = true): void {
  cachedPreferences = next
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore unavailable storage.
    }
  }
  listeners.forEach((listener) => listener())
}

interface PreferencesContextValue {
  preferences: Preferences
  setPreferences: (prefs: Partial<Preferences>) => void
  resetPreferences: () => void
}

const PreferencesContext = createContext<PreferencesContextValue>({
  preferences: DEFAULT_PREFERENCES,
  setPreferences: () => {},
  resetPreferences: () => {},
})

export function usePreferences() {
  return useContext(PreferencesContext)
}

export default function PreferencesProvider({ children }: { children: ReactNode }) {
  const preferences = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setPreferences = useCallback((prefs: Partial<Preferences>) => {
    commitPreferences(normalizePreferences({ ...getSnapshot(), ...prefs }))
  }, [])

  const resetPreferences = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore unavailable storage.
    }
    commitPreferences({ ...DEFAULT_PREFERENCES }, false)
  }, [])

  const value = useMemo(
    () => ({ preferences, setPreferences, resetPreferences }),
    [preferences, setPreferences, resetPreferences],
  )

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  )
}
