import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PREFERENCES,
  getFontFamilyClass,
  getFontScale,
  normalizePreferences,
} from '../src/lib/typography'

describe('preferences', () => {
  it('falls back to defaults for missing or malformed storage', () => {
    expect(normalizePreferences(null)).toEqual(DEFAULT_PREFERENCES)
    expect(normalizePreferences('not-an-object')).toEqual(DEFAULT_PREFERENCES)
    expect(normalizePreferences({ fontSize: 'gigantic', fontFamily: 'comic' })).toMatchObject({
      fontSize: 'medium',
      fontFamily: 'serif',
    })
  })

  it('drops an unknown translation instead of storing it', () => {
    expect(normalizePreferences({ defaultTranslation: 'niv' }).defaultTranslation).toBe('kjv')
    expect(normalizePreferences({ defaultTranslation: 'web' }).defaultTranslation).toBe('web')
  })

  it('keeps valid preferences and normalizes the notification flag', () => {
    expect(
      normalizePreferences({
        fontSize: 'large',
        fontFamily: 'sans',
        defaultTranslation: 'bbe',
        notifications: true,
      }),
    ).toMatchObject({
      fontSize: 'large',
      fontFamily: 'sans',
      defaultTranslation: 'bbe',
      notifications: true,
    })
    expect(normalizePreferences({ notifications: 'yes' }).notifications).toBe(false)
  })

  it('maps font scale and family to the values used by the verse display', () => {
    expect(getFontScale('small')).toBe(0.85)
    expect(getFontScale('large')).toBe(1.2)
    expect(getFontFamilyClass('serif')).toBe('font-serif')
    expect(getFontFamilyClass('sans')).toBe('font-sans')
  })
})
