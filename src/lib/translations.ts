export interface TranslationInfo {
  id: string
  name: string
  abbr: string
  language: string
  license: string
  apiParam: string // bible-api.com translation param
}

export const TRANSLATIONS: TranslationInfo[] = [
  { id: 'kjv', name: 'King James Version', abbr: 'KJV', language: 'en', license: 'Public Domain', apiParam: 'kjv' },
  { id: 'web', name: 'World English Bible', abbr: 'WEB', language: 'en', license: 'Public Domain', apiParam: 'web' },
  { id: 'bbe', name: 'Bible in Basic English', abbr: 'BBE', language: 'en', license: 'Public Domain', apiParam: 'bbe' },
  { id: 'oeb-cw', name: 'Open English Bible', abbr: 'OEB', language: 'en', license: 'Public Domain/CC-BY-SA', apiParam: 'oeb-cw' },
]

export const DEFAULT_TRANSLATION = 'kjv'
export function getTranslation(id: string) { return TRANSLATIONS.find(t => t.id === id) || TRANSLATIONS[0] }
