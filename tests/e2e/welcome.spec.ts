import { test, expect, type Page } from '@playwright/test'

/** Walks the whole page so every reveal has been triggered. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y <= height; y += 400) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(40)
  }
}

const hiddenFeatureRows = (page: Page) =>
  page.locator('#prepare li').evaluateAll((rows) => rows.filter((row) => getComputedStyle(row).opacity !== '1').length)

test.describe('welcome page', () => {
  for (const width of [320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560]) {
    test(`fits ${width}px with no horizontal scroll`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
      await page.setViewportSize({ width, height: width < 768 ? 800 : 900 })
      await page.goto('/welcome')
      await scrollThrough(page)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBeLessThanOrEqual(0)
      const control = width < 768
        ? page.getByRole('button', { name: 'Open menu' })
        : page.getByRole('navigation', { name: 'Welcome sections' })
      const box = (await control.boundingBox())!
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(errors).toEqual([])
    })
  }

  test('mobile menu opens, closes with Escape and follows a link', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/welcome')
    const toggle = page.getByRole('button', { name: 'Open menu' })
    await toggle.click()
    const menu = page.getByRole('navigation', { name: 'Welcome menu' })
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(toggle).toBeFocused()
    await toggle.click()
    await menu.getByRole('link', { name: 'Before Sunday' }).click()
    await expect(menu).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Ready before Sunday' })).toBeInViewport()
  })

  test('ticker can be paused and feature rows reveal', async ({ page }) => {
    await page.goto('/welcome')
    await page.getByRole('button', { name: 'Pause the scrolling list' }).click()
    await expect(page.getByRole('button', { name: 'Play the scrolling list' })).toBeVisible()
    await expect.poll(() => hiddenFeatureRows(page)).toBeGreaterThan(0)
    await scrollThrough(page)
    await expect.poll(() => hiddenFeatureRows(page)).toBe(0)
  })

  test('reduced motion shows everything and offers no moving parts', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/welcome')
    await expect(page.getByRole('button', { name: 'Pause the scrolling list' })).toBeHidden()
    await page.waitForTimeout(500)
    expect(await hiddenFeatureRows(page)).toBe(0)
  })

  test('server HTML hides nothing for a reveal animation', async ({ request }) => {
    const html = await (await request.get('/welcome')).text()
    expect(html).toContain('Ready before Sunday')
    expect(html).not.toMatch(/opacity:\s*0[;"]/)
  })

  for (const scheme of ['light', 'dark'] as const) {
    for (const width of [390, 1440]) {
      test(`screenshot ${scheme} ${width}px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme })
        await page.setViewportSize({ width, height: 900 })
        await page.goto('/welcome')
        await page.waitForTimeout(1200)
        await page.screenshot({ path: `tmp-qa/welcome-${scheme}-${width}.png` })
      })
    }
  }
})

test.describe('first visit', () => {
  // Start without the cookie that the rest of the suite carries.
  test.use({ storageState: { cookies: [], origins: [] } })

  test('goes to the welcome page once, then opens the app', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/welcome$/)

    await page.getByRole('link', { name: 'Open SmartPreach' }).first().click()
    await expect(page.getByRole('combobox', { name: 'Search Bible verses' })).toBeVisible()

    await page.goto('/')
    await expect(page).not.toHaveURL(/welcome/)
  })
})
