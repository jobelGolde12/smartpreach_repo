import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '../app/api/bible-download/route'

/**
 * The offline download route used to fetch one chapter at a time. These tests
 * protect the bounded-concurrency behaviour and the fail-fast guarantee.
 */

const realFetch = globalThis.fetch
let inFlight = 0
let maxInFlight = 0
let calls: string[] = []
let failAll = false

function chapterNumberFrom(url: string): { book: string; chapter: number } {
  const path = decodeURIComponent(new URL(url).pathname.replace(/^\//, ''))
  const index = path.lastIndexOf(' ')
  return { book: path.slice(0, index), chapter: Number(path.slice(index + 1)) }
}

beforeEach(() => {
  process.env.LOG_LEVEL = 'warn'
  inFlight = 0
  maxInFlight = 0
  calls = []
  failAll = false

  vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => {
    const url = String(input)
    calls.push(url)
    inFlight += 1
    maxInFlight = Math.max(maxInFlight, inFlight)
    // Yield so concurrent calls overlap.
    await new Promise((resolve) => setTimeout(resolve, 2))
    inFlight -= 1

    if (failAll) return new Response('upstream down', { status: 503 })

    const { book, chapter } = chapterNumberFrom(url)
    return new Response(
      JSON.stringify({ verses: [{ verse: 1, text: ` ${book} ${chapter}:1 ` }] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  globalThis.fetch = realFetch
})

describe('bible download route', () => {
  it('fetches chapters concurrently and preserves canonical order', async () => {
    const request = new NextRequest('http://localhost/api/bible-download?start=0&chunk=1')
    const response = await GET(request)
    const data = await response.json()

    expect(data.verses).toHaveLength(50) // Genesis has 50 chapters
    expect(data.verses[0].reference).toBe('Genesis 1:1')
    expect(data.verses[49].reference).toBe('Genesis 50:1')
    expect(data.verses[0].text).toBe('Genesis 1:1')
    expect(maxInFlight).toBeGreaterThan(1)
    expect(maxInFlight).toBeLessThanOrEqual(6)
    expect(data.error).toBeUndefined()
  })

  it('stops early when the upstream keeps failing', async () => {
    failAll = true
    const request = new NextRequest('http://localhost/api/bible-download?start=0&chunk=1')
    const response = await GET(request)
    const data = await response.json()

    expect(data.error).toBeDefined()
    expect(data.verses).toHaveLength(0)
    expect(calls.length).toBeLessThan(50)
  })
})
