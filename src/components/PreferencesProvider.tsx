'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Preferences = {
  fontSize: string
  language: string
}

const PreferencesContext = createContext<{
  preferences: Preferences
  setPreferences: (prefs: Partial<Preferences>) => void
}>({
  preferences: {
    fontSize: 'medium',
    language: 'en'
  },
  setPreferences: () => {}
})

export function usePreferences() {
  return useContext(PreferencesContext)
}

export default function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferencesState] = useState<Preferences>({ fontSize: 'medium', language: 'en' })

  // Hydrate from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const saved = localStorage.getItem('preferences')
      if (saved) setPreferencesState(JSON.parse(saved))
    } catch {}
  }, [])

  const setPreferences = (prefs: Partial<Preferences>) => {
    setPreferencesState((prev) => ({ ...prev, ...prefs }))
  }

  useEffect(() => {
    try {
      localStorage.setItem('preferences', JSON.stringify(preferences))
    } catch {}
  }, [preferences])

  return (
    <PreferencesContext.Provider value={{ preferences, setPreferences }}>
      {children}
    </PreferencesContext.Provider>
  )
}