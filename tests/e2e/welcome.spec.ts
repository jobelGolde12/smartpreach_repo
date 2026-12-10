import { test, expect } from '@playwright/test'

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
