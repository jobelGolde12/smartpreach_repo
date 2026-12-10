import { test, expect } from '@playwright/test'
import { gotoApp, searchFor, searchBox, hideDevOverlay, ROMANS_8_28 } from './helpers'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

const bottomNav = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Primary' })

test.describe('mobile layout (390x844)', () => {
  test.beforeEach(async ({ page }) => {
    await gotoApp(page)
    await hideDevOverlay(page)
  })

  test('home has no horizontal scrolling', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('bottom navigation shows the five primary tabs', async ({ page }) => {
    const nav = bottomNav(page)
    await expect(nav).toBeVisible()
    for (const name of ['Home', 'Bible', 'Search', 'Related', 'Settings']) {
      await expect(nav.getByText(name, { exact: true })).toBeVisible()
    }
  })

  test('searching on a phone shows the verse', async ({ page }) => {
    await searchBox(page).tap()
    await searchFor(page, 'Romans 8:28')
    await expect(page.getByRole('main')).toContainText(ROMANS_8_28)
  })

  test('Search tab focuses the search box', async ({ page }) => {
    await bottomNav(page).getByText('Search', { exact: true }).tap()
    await expect(searchBox(page)).toBeFocused()
  })

  test('Settings tab opens the settings page', async ({ page }) => {
    await bottomNav(page).getByText('Settings', { exact: true }).tap()
    await expect(page).toHaveURL(/\/settings$/)
  })

  test('Bible tab opens the navigator drawer', async ({ page }) => {
    await bottomNav(page).getByText('Bible', { exact: true }).tap()
    await expect(page.locator('#navigation-sidebar')).toBeInViewport()
  })

  test('bottom navigation stays usable while the Bible drawer is open', async ({ page }) => {
    const nav = bottomNav(page)
    await nav.getByText('Bible', { exact: true }).tap()
    await expect(page.locator('#navigation-sidebar')).toBeInViewport()

    // A real tap (no force) must reach the tab instead of landing on the drawer.
    await nav.getByText('Related', { exact: true }).tap({ timeout: 5_000 })
    await expect(page.locator('#navigation-sidebar')).not.toBeInViewport()
  })

  test('the drawer can be closed with its close button', async ({ page }) => {
    await bottomNav(page).getByText('Bible', { exact: true }).tap()
    await page.locator('#navigation-sidebar').getByRole('button', { name: 'Close sidebar' }).tap()
    await expect(page.locator('#navigation-sidebar')).not.toBeInViewport()
  })

  test('settings page has no horizontal scrolling on a phone', async ({ page }) => {
    await page.goto('/settings', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('body')).not.toBeEmpty()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })
})
