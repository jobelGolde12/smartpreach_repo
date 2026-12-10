import { test, expect, type Locator, type Page } from '@playwright/test'
import { gotoApp, searchBox, focusPage } from './helpers'

const handle = (page: Page, side: 'left' | 'right') =>
  page.locator(`[data-sidebar-resize-handle="${side}"]`)

const width = async (h: Locator) => Number(await h.getAttribute('aria-valuenow'))

async function drag(page: Page, h: Locator, dx: number) {
  const box = await h.boundingBox()
  if (!box) throw new Error('resize handle is not visible')
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx / 2, y, { steps: 8 })
  await page.mouse.move(x + dx, y, { steps: 8 })
  await page.mouse.up()
}

test.describe('keyboard and landmarks', () => {
  test('page exposes banner, main and a labelled search form', async ({ page }) => {
    await gotoApp(page)
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('search', { name: 'Search Bible verses' })).toBeVisible()
    await expect(searchBox(page)).toHaveAccessibleName('Search Bible verses')
  })

  test('"/" and Ctrl+K both focus the search box', async ({ page }) => {
    await gotoApp(page)
    await focusPage(page)
    await page.keyboard.press('/')
    await expect(searchBox(page)).toBeFocused()

    // The suggestion dropdown covers the page now, so blur the input instead of clicking away.
    await searchBox(page).blur()
    await expect(searchBox(page)).not.toBeFocused()
    await page.keyboard.press('Control+k')
    await expect(searchBox(page)).toBeFocused()
  })

  test('"?" opens the shortcut help dialog and Escape closes it', async ({ page }) => {
    await gotoApp(page)
    await focusPage(page)
    await page.keyboard.press('?')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('More options reports expanded state and closes on Escape', async ({ page }) => {
    await gotoApp(page)
    const more = page.getByRole('button', { name: 'More options' })
    await expect(more).toHaveAttribute('aria-expanded', 'false')
    await more.click()
    await expect(more).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(more).toHaveAttribute('aria-expanded', 'false')
  })

  test('icon-only header links have accessible names', async ({ page }) => {
    await gotoApp(page)
    await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Analytics' }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'More options' })).toBeVisible()
  })
})

test.describe('resizable sidebars', () => {
  test('both resize handles expose their current width', async ({ page }) => {
    await gotoApp(page)
    for (const side of ['left', 'right'] as const) {
      const h = handle(page, side)
      await expect(h).toHaveAttribute('aria-valuenow', /^\d+$/)
      await expect(h).toHaveAttribute('aria-valuemin', /^\d+$/)
      await expect(h).toHaveAttribute('aria-valuemax', /^\d+$/)
    }
  })

  test('dragging the left handle widens the left sidebar', async ({ page }) => {
    await gotoApp(page)
    const h = handle(page, 'left')
    const before = await width(h)
    await drag(page, h, 120)
    await expect.poll(() => width(h)).toBeGreaterThan(before)
  })

  test('dragging the right handle widens the right sidebar', async ({ page }) => {
    await gotoApp(page)
    const h = handle(page, 'right')
    const before = await width(h)
    await drag(page, h, -120)
    await expect.poll(() => width(h)).toBeGreaterThan(before)
  })

  test('arrow keys resize a focused handle', async ({ page }) => {
    await gotoApp(page)
    const h = handle(page, 'left')
    await h.focus()
    const before = await width(h)
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => width(h)).toBeGreaterThan(before)
    const grown = await width(h)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => width(h)).toBeLessThan(grown)
  })

  test('a resized width is kept after reload', async ({ page }) => {
    await gotoApp(page)
    const h = handle(page, 'left')
    await drag(page, h, 100)
    await expect.poll(() => width(h)).toBeGreaterThan(320)
    const resized = await width(h)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(searchBox(page)).toBeVisible()
    await expect.poll(() => width(handle(page, 'left'))).toBe(resized)
  })

  test('dragging far left collapses the sidebar and clicking the handle restores it', async ({ page }) => {
    await gotoApp(page)
    const h = handle(page, 'left')
    const open = await width(h)
    await drag(page, h, -700)
    await expect.poll(() => width(h)).toBeLessThan(open)
    const collapsed = await width(h)

    const box = await h.boundingBox()
    if (!box) throw new Error('resize handle is not visible')
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect.poll(() => width(h)).toBeGreaterThan(collapsed)
  })
})
