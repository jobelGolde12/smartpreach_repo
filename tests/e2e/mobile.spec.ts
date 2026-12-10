import { test, expect, type Page } from '@playwright/test'
import { gotoApp, hideDevOverlay } from './helpers'

const leftDrawer = (page: Page) => page.locator('#navigation-sidebar')
const rightDrawer = (page: Page) => page.locator('#library-sidebar')

test.describe('mobile drawers', () => {
  test('resize handles stay off the touch layout (F13)', async ({ page }) => {
    await gotoApp(page)
    await hideDevOverlay(page)

    await expect(page.locator('[data-sidebar-resize-handle="left"]')).toBeHidden()
    await expect(page.locator('[data-sidebar-resize-handle="right"]')).toBeHidden()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('the Bible tab opens the navigation drawer over the verse', async ({ page }) => {
    await gotoApp(page)
    await hideDevOverlay(page)
    await page.getByRole('button', { name: 'Bible', exact: true }).tap()

    await expect(leftDrawer(page)).toBeInViewport()
    await expect(page.getByPlaceholder('Search books...')).toBeVisible()

    // The scrim closes it without leaving the page.
    await page.mouse.click(350, 200)
    await expect(leftDrawer(page)).not.toBeInViewport()
  })

  test('the Related tab opens the library drawer and it closes again', async ({ page }) => {
    await gotoApp(page)
    await hideDevOverlay(page)
    await page.getByRole('button', { name: 'Related', exact: true }).tap()

    await expect(rightDrawer(page)).toBeInViewport()
    await expect(rightDrawer(page).getByRole('tab', { name: 'Related' })).toBeVisible()

    await page.mouse.click(20, 200)
    await expect(rightDrawer(page)).not.toBeInViewport()
  })

  test('a desktop width saved earlier does not widen the mobile drawer', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoApp(page)
    await hideDevOverlay(page)

    await page.locator('[data-sidebar-resize-handle="left"]').focus()
    await page.keyboard.press('End')
    await expect
      .poll(async () =>
        Number(
          await page
            .locator('[data-sidebar-resize-handle="left"]')
            .getAttribute('aria-valuenow'),
        ),
      )
      .toBeGreaterThan(320)

    await page.setViewportSize({ width: 390, height: 844 })
    await page.getByRole('button', { name: 'Bible', exact: true }).tap()

    const box = await leftDrawer(page).boundingBox()
    if (!box) throw new Error('navigation drawer is not visible')
    expect(box.width).toBeLessThanOrEqual(390 * 0.86)
    expect(box.width).toBeGreaterThan(390 * 0.8)
  })

  test('the open drawer does not cover the bottom navigation', async ({ page }) => {
    await gotoApp(page)
    await hideDevOverlay(page)
    await page.getByRole('button', { name: 'Bible', exact: true }).tap()

    const drawer = await leftDrawer(page).boundingBox()
    const nav = await page.getByRole('navigation', { name: 'Primary' }).boundingBox()
    if (!drawer || !nav) throw new Error('drawer or bottom navigation is missing')

    // The drawer ends above the 68px tab bar so every tab stays tappable.
    expect(drawer.y + drawer.height).toBeLessThanOrEqual(nav.y + 1)
  })
})
