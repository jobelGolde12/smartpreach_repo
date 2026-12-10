import { test, expect } from '@playwright/test'
import {
  gotoApp,
  searchFor,
  searchBox,
  focusPage,
  JOHN_3_16,
  JOHN_3_17,
  ROMANS_8_28,
} from './helpers'

test.describe('core user journeys', () => {
  test('home page loads with header, search box and main region', async ({ page }) => {
    await gotoApp(page)
    await expect(page).toHaveTitle(/SmartPreach/)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(searchBox(page)).toHaveAttribute('placeholder', /John 3:16/)
  })

  test('typing a reference and pressing Enter shows the verse', async ({ page }) => {
    await gotoApp(page)
    const box = searchBox(page)
    await box.click()
    await box.pressSequentially('John 3:16', { delay: 40 })
    await box.press('Enter')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
  })

  test('j and k keys move to the next and previous verse', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)

    await focusPage(page)
    await page.keyboard.press('j')
    await expect(page.getByRole('main')).toContainText(JOHN_3_17)

    await page.keyboard.press('k')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
  })

  test('history Back and Forward buttons walk between searched verses', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
    await searchFor(page, 'Romans 8:28')
    await expect(page.getByRole('main')).toContainText(ROMANS_8_28)

    await page.getByRole('button', { name: /Back/ }).click()
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)

    await page.getByRole('button', { name: /Forward/ }).click()
    await expect(page.getByRole('main')).toContainText(ROMANS_8_28)
  })

  test('parallel mode can be switched on and is remembered', async ({ page }) => {
    await gotoApp(page)
    const parallel = page.getByLabel('Parallel')
    await parallel.check()
    await searchFor(page, 'Psalm 23:1')
    await expect(page.getByRole('main')).toContainText(/LORD\s+is\s+my\s+shepherd/i)
    // Parallel mode also shows the secondary translation (WEB) next to the primary (KJV).
    await expect(page.getByRole('main')).toContainText(/Yahweh\s+is\s+my\s+shepherd/i)
    await expect.poll(() => page.evaluate(() => localStorage.getItem('parallelMode'))).toBe('1')

    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.getByLabel('Parallel')).toBeChecked()
  })

  test('More options menu lets the user pick Tagalog', async ({ page }) => {
    await gotoApp(page)
    const more = page.getByRole('button', { name: 'More options' })
    await more.click()
    await page.getByText('Translate to').click()
    await page.getByRole('button', { name: 'Tagalog' }).click()

    // Picking a language closes the menu; reopening shows the choice.
    await expect(page.getByText('Keyboard shortcuts (?)')).toBeHidden()
    await more.click()
    await expect(page.getByText('Translate to').locator('..').locator('..')).toContainText('Tagalog')
  })

  test('header icons navigate to Settings and Analytics', async ({ page }) => {
    await gotoApp(page)
    await page.getByRole('link', { name: 'Settings' }).first().click()
    await expect(page).toHaveURL(/\/settings$/)
    await page.goBack()
    await page.getByRole('link', { name: 'Analytics' }).first().click()
    await expect(page).toHaveURL(/\/analytics$/)
  })

  for (const path of ['/settings', '/analytics', '/presentations']) {
    test(`${path} renders content without server errors`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status()).toBe(200)
      await expect(page.locator('body')).not.toBeEmpty()
      await expect(page.getByText(/Application error|Internal Server Error/i)).toHaveCount(0)
    })
  }

  test('unknown routes show the not-found page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist', { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(404)
    await expect(page.locator('body')).toContainText(/not found|404/i)
  })
})
