/** KJV text copied from scripts/turso/seed.sql, so the page needs no database or API call. */
export const VERSES = {
  'John 3:16':
    'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
  'Psalms 23:1': 'The LORD is my shepherd; I shall not want.',
  'Ephesians 2:8':
    'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God.',
  'John 14:27':
    'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you.',
} as const

export type Reference = keyof typeof VERSES

/** Theme words shown on the welcome page. */
export const THEMES = ['love', 'faith', 'hope', 'grace', 'peace', 'salvation', 'prayer', 'strength', 'wisdom']
