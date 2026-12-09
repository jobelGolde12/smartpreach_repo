import { DEFAULT_TRANSLATION, TRANSLATIONS } from './translations'

export const FONT_SIZE_OPTIONS = [
  { id: 'small', label: 'Small', scale: 0.85, previewPx: 17 },
  { id: 'medium', label: 'Medium', scale: 1, previewPx: 20 },
  { id: 'large', label: 'Large', scale: 1.2, previewPx: 24 },
] as const

export type FontSizePreference = (typeof FONT_SIZE_OPTIONS)[number]['id']

export const FONT_FAMILY_OPTIONS = [
  { id: 'serif', label: 'Serif', description: 'Classic, editorial', className: 'font-serif' },
  { id: 'sans', label: 'Sans', description: 'Clean, modern', className: 'font-sans' },
] as const

export type FontFamilyPreference = (typeof FONT_FAMILY_OPTIONS)[number]['id']

export interface Preferences {
  fontSize: FontSizePreference
  fontFamily: FontFamilyPreference
  defaultTranslation: string
  notifications: boolean
  language: string
}

export const DEFAULT_PREFERENCES: Preferences = {
  fontSize: 'medium',
  fontFamily: 'serif',
  defaultTranslation: DEFAULT_TRANSLATION,
  notifications: false,
  language: 'en',
}

export function getFontScale(fontSize: string): number {
  return FONT_SIZE_OPTIONS.find((option) => option.id === fontSize)?.scale ?? 1
}

export function getFontFamilyClass(fontFamily: string): string {
  return (
    FONT_FAMILY_OPTIONS.find((option) => option.id === fontFamily)?.className ??
    'font-serif'
  )
}

/**
 * Turns whatever was stored in localStorage into a complete, valid
 * preferences object. Unknown or outdated values fall back to defaults
 * instead of leaking into the UI.
 */
export function normalizePreferences(raw: unknown): Preferences {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFERENCES }

  const stored = raw as Record<string, unknown>
  const fontSize = FONT_SIZE_OPTIONS.some((option) => option.id === stored.fontSize)
    ? (stored.fontSize as FontSizePreference)
    : DEFAULT_PREFERENCES.fontSize
  const fontFamily = FONT_FAMILY_OPTIONS.some((option) => option.id === stored.fontFamily)
    ? (stored.fontFamily as FontFamilyPreference)
    : DEFAULT_PREFERENCES.fontFamily
  const defaultTranslation =
    typeof stored.defaultTranslation === 'string' &&
    TRANSLATIONS.some((translation) => translation.id === stored.defaultTranslation)
      ? stored.defaultTranslation
      : DEFAULT_PREFERENCES.defaultTranslation

  return {
    fontSize,
    fontFamily,
    defaultTranslation,
    notifications: stored.notifications === true,
    language: typeof stored.language === 'string' ? stored.language : DEFAULT_PREFERENCES.language,
  }
}
