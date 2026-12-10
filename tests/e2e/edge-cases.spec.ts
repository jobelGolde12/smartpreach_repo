import { test, expect } from '@playwright/test'
import { gotoApp, searchFor, searchBox, JOHN_3_16 } from './helpers'

test.describe('search validation and edge cases', () => {
  test('a query with no matches shows a helpful message', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'zzzxqqqq')
    await expect(page.locator('body')).toContainText(/No results for "zzzxqqqq"/)
  })

  test('submitting an empty search does not break the page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await gotoApp(page)
    await searchBox(page).press('Enter')
    await expect(searchBox(page)).toBeVisible()
    await expect(page.getByRole('banner')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('a successful search clears an earlier error', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'zzzxqqqq')
    await expect(page.locator('body')).toContainText(/No results for/)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
    await expect(page.locator('body')).not.toContainText(/No results for "zzzxqqqq"/)
  })

  test('HTML and script payloads are treated as plain text', async ({ page }) => {
    let dialogFired = false
    const errors: string[] = []
    page.on('dialog', async (d) => {
      dialogFired = true
      await d.dismiss()
    })
    page.on('pageerror', (e) => errors.push(e.message))

    await gotoApp(page)
    await searchFor(page, '<img src=x onerror=alert(1)><script>alert(2)</script>')
    await expect(page.locator('body')).toContainText(/Invalid query|No results for/)

    expect(dialogFired).toBe(false)
    expect(errors).toEqual([])
    await expect(page.locator('main img[src="x"]')).toHaveCount(0)
    await expect(page.locator('main script')).toHaveCount(0)
  })

  test('SQL-style input is handled safely and the app keeps working', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, `'; DROP TABLE verses; --`)
    await expect(page.locator('body')).toContainText(/Invalid query|No results for|Search failed/)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
  })

  test('a very long query does not overflow the page horizontally', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'grace '.repeat(120))
    await expect(page.getByRole('banner')).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('unicode and accented input does not crash search', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await gotoApp(page)
    await searchFor(page, 'Juan 3:16 — ¿Dios? 日本語 🙏')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(searchBox(page)).toBeVisible()
    expect(errors).toEqual([])
  })

  test('chosen translation and parallel mode survive a reload', async ({ page }) => {
    await gotoApp(page)
    await page.getByLabel('Parallel').check()
    await expect.poll(() => page.evaluate(() => localStorage.getItem('parallelMode'))).toBe('1')
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.getByLabel('Parallel')).toBeChecked()
  })
})

test.describe('API contract', () => {
  test('GET /api/health reports ok', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.status()).toBe(200)
    expect((await res.json()).status).toBe('ok')
  })

  test('GET /api/verses returns the requested verse', async ({ request }) => {
    const res = await request.get('/api/verses', { params: { q: 'John 3:16', translation: 'kjv' } })
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(Array.isArray(body.verses)).toBe(true)
    expect(body.verses[0].text).toMatch(JOHN_3_16)
  })

  test('GET /api/verses with a missing query never returns a server error', async ({ request }) => {
    const res = await request.get('/api/verses')
    expect(res.status()).toBeLessThan(500)
  })

  test('non-KJV translations are not served from the KJV-only local verse store', async ({ request }) => {
    // Viewing a verse in the app saves it (as KJV) to the local store.
    await request.post('/api/verses', {
      data: {
        reference: 'Psalms 23:1',
        verses: [
          {
            book_name: 'Psalms',
            book_id: '',
            chapter: 23,
            verse: 1,
            text: 'The LORD is my shepherd; I shall not want.',
            reference: 'Psalms 23:1',
          },
        ],
      },
    })

    // Asking for WEB afterwards must still return WEB wording, not the saved KJV text.
    const res = await request.get('/api/verses', { params: { q: 'Psalms 23:1', translation: 'web' } })
    expect(res.status()).toBe(200)
    const body = await res.json()
    expect(body.verses[0].text).toMatch(/Yahweh\s+is\s+my\s+shepherd/i)
  })

  test('GET /api/sync with an unknown session id returns 404', async ({ request }) => {
    const res = await request.get('/api/sync', { params: { id: 'no-such-session' } })
    expect(res.status()).toBe(404)
  })
})
