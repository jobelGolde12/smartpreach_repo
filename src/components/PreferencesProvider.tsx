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
  const [preferences, setPreferencesState] = useState<Preferences>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('preferences')
      if (saved) {
        return JSON.parse(saved)
      }
    }
    return { fontSize: 'medium', language: 'en' }
  })

  const setPreferences = (prefs: Partial<Preferences>) => {
    setPreferencesState((prev) => ({ ...prev, ...prefs }))
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferences', JSON.stringify(preferences))
    }
  }, [preferences])

  return (
    <PreferencesContext.Provider value={{ preferences, setPreferences }}>
      {children}
    </PreferencesContext.Provider>
  )
}