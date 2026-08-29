import { describe, it, expect } from 'vitest'
import { sanitizeQuery, isValidVerseQuery, rateLimit } from '../src/lib/security'

describe('security helpers', () => {
  it('sanitizeQuery strips control chars and truncates', () => {
    expect(sanitizeQuery('hello\nworld', 50)).toBe('helloworld')
    expect(sanitizeQuery('a'.repeat(200), 50)).toBe('a'.repeat(50))
  })

  it('isValidVerseQuery rejects short/invalid chars', () => {
    expect(isValidVerseQuery('')).toBe(false)
    expect(isValidVerseQuery('John 3:16')).toBe(true)
  })

  it('rateLimit allows requests under max', () => {
    const result = rateLimit('test', 2, 60000)
    expect(result.ok).toBe(true)
  })
})
