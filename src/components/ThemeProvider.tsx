'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react'

export type Theme = 'light' | 'dark' | 'system'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'system',
  setTheme: () => {},
})

const STORAGE_KEY = 'theme'

/**
 * The theme is a tiny external store so that:
 * - the server render and the first client render agree (no hydration mismatch),
 * - the stored choice is read as-is instead of being overwritten on mount,
 * - `setTheme` writes to storage in the same tick it updates the UI,
 * - other tabs stay in sync through the `storage` event.
 */
let cachedTheme: Theme | null = null
const listeners = new Set<() => void>()

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system'
}

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isTheme(stored)) return stored
  } catch {
    // Storage may be unavailable; fall back to the device preference.
  }
  return 'system'
}

function getSnapshot(): Theme {
  if (cachedTheme === null) cachedTheme = readStoredTheme()
  return cachedTheme
}

function getServerSnapshot(): Theme {
  return 'system'
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedTheme = null
      onStoreChange()
    }
  }
  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener('storage', onStorage)
  }
}

// Helper to get the actual theme value (resolves 'system' to actual theme)
function getResolvedTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'light'
  }
  return theme
}

// Helper to apply theme to document
function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return

  const resolvedTheme = getResolvedTheme(theme)
  const isDark = resolvedTheme === 'dark'

  document.documentElement.classList.remove('dark', 'light')
  document.documentElement.classList.add(isDark ? 'dark' : 'light')

  if (isDark) {
    document.documentElement.style.setProperty('--background', '#0a0a0f')
    document.documentElement.style.setProperty('--foreground', '#f1f5f9')
  } else {
    document.documentElement.style.setProperty('--background', '#ffffff')
    document.documentElement.style.setProperty('--foreground', '#0f172a')
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const setTheme = useCallback((next: Theme) => {
    cachedTheme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore unavailable storage.
    }
    listeners.forEach((listener) => listener())
  }, [])

  // Apply the theme and keep "system" in sync with the device preference.
  useEffect(() => {
    // Read the authoritative stored value instead of the rendered one: during
    // hydration React still renders the server snapshot, and applying it would
    // briefly undo the class that the inline script in the root layout set.
    applyTheme(getSnapshot())

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (getSnapshot() === 'system') applyTheme('system')
    }

    mediaQuery.addEventListener('change', handleChange)

    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
