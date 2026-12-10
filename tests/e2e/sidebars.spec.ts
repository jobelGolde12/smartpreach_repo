import { test, expect, type Locator, type Page } from '@playwright/test'
import { gotoApp, searchFor, focusPage, JOHN_3_16, JOHN_3_17 } from './helpers'

const handle = (page: Page, side: 'left' | 'right') =>
  page.locator(`[data-sidebar-resize-handle="${side}"]`)

const width = async (h: Locator) => Number(await h.getAttribute('aria-valuenow'))

async function dragBy(page: Page, h: Locator, dx: number) {
  const box = await h.boundingBox()
  if (!box) throw new Error('resize handle is not visible')
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx / 2, y, { steps: 6 })
  await page.mouse.move(x + dx, y, { steps: 6 })
  await page.mouse.up()
}

test.describe('sidebar behaviour', () => {
  test('clicking a divider never overwrites the saved width (F05)', async ({ page }) => {
    await gotoApp(page)
    const left = handle(page, 'left')
    const before = await width(left)
    const stored = await page.evaluate(() => localStorage.getItem('leftSidebarWidth'))

    const box = await left.boundingBox()
    if (!box) throw new Error('left handle is not visible')
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)

    await expect.poll(() => width(left)).toBe(before)
    expect(await page.evaluate(() => localStorage.getItem('leftSidebarWidth'))).toBe(stored)
  })

  test('arrow keys on a handle resize without changing the verse (F01)', async ({ page }) => {
    await gotoApp(page)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)

    const left = handle(page, 'left')
    await left.focus()
    const before = await width(left)
    await page.keyboard.press('ArrowRight')

    await expect.poll(() => width(left)).toBeGreaterThan(before)
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)
    await expect(page.getByRole('main')).not.toContainText(JOHN_3_17)
  })

  test('the icon rail opens the chosen view instead of changing hidden state (F02)', async ({ page }) => {
    await gotoApp(page)

    await page.getByRole('button', { name: 'Collapse navigation sidebar' }).click()
    const collapsedWidth = await width(handle(page, 'left'))
    await page.getByRole('button', { name: 'Bible Navigator' }).click()

    await expect.poll(() => width(handle(page, 'left'))).toBeGreaterThan(collapsedWidth)
    await expect(page.getByPlaceholder('Search books...')).toBeVisible()

    await page.getByRole('button', { name: 'Collapse library sidebar' }).click()
    const collapsedRight = await width(handle(page, 'right'))
    await page.locator('#library-sidebar').getByRole('button', { name: 'Collections' }).click()

    await expect.poll(() => width(handle(page, 'right'))).toBeGreaterThan(collapsedRight)
    await expect(page.getByRole('tab', { name: 'Collections', selected: true })).toBeVisible()
  })

  test('collapsing keeps the selected book and chapter mounted (F06)', async ({ page }) => {
    await gotoApp(page)
    await page.getByRole('button', { name: 'Bible Navigator' }).click()
    await page.locator('#navigation-sidebar').getByRole('button', { name: /Genesis/ }).click()
    await expect(page.getByText('50 chapters — select one')).toBeVisible()

    await page.getByRole('button', { name: 'Collapse navigation sidebar' }).click()
    await page.getByRole('button', { name: 'Expand navigation sidebar' }).click()

    await expect(page.getByText('50 chapters — select one')).toBeVisible()
  })

  test('focus moves to the replacement toggle after collapsing and restoring (F08)', async ({ page }) => {
    await gotoApp(page)

    await page.getByRole('button', { name: 'Collapse navigation sidebar' }).focus()
    await page.getByRole('button', { name: 'Collapse navigation sidebar' }).click()
    await expect(page.getByRole('button', { name: 'Expand navigation sidebar' })).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Collapse navigation sidebar' })).toBeFocused()
  })

  test('Escape during a drag restores both panels (F10)', async ({ page }) => {
    await gotoApp(page)
    const left = handle(page, 'left')
    const right = handle(page, 'right')
    const leftBefore = await width(left)
    const rightBefore = await width(right)

    const box = await left.boundingBox()
    if (!box) throw new Error('left handle is not visible')
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 120, y, { steps: 8 })
    await expect.poll(() => width(left)).toBeGreaterThan(leftBefore)

    await page.keyboard.press('Escape')
    await page.mouse.up()

    await expect.poll(() => width(left)).toBe(leftBefore)
    expect(await width(right)).toBe(rightBefore)
  })

  test('the More options menu paints above both sidebars (F07)', async ({ page }) => {
    await gotoApp(page)
    await page.getByRole('button', { name: 'More options' }).click()

    const item = page.getByText('Keyboard shortcuts (?)')
    const box = await item.boundingBox()
    if (!box) throw new Error('menu item is not visible')

    const onTop = await page.evaluate(
      ({ x, y, label }) => {
        const element = document.elementFromPoint(x, y)
        return Boolean(
          element?.closest('div')?.textContent?.includes(label) ||
            element?.textContent?.includes(label),
        )
      },
      { x: box.x + box.width / 2, y: box.y + box.height / 2, label: 'Keyboard shortcuts (?)' },
    )
    expect(onTop).toBe(true)
  })

  test('the centre stays usable when both sidebars are at maximum at 1024px (F04)', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await gotoApp(page)
    await searchFor(page, 'John 3:16')
    await expect(page.getByRole('main')).toContainText(JOHN_3_16)

    await handle(page, 'left').focus()
    await page.keyboard.press('End')
    await handle(page, 'right').focus()
    await page.keyboard.press('End')

    // At 1024px both panels cannot hold their 480px maximum; the centre's
    // 360px reserve caps them instead of overflowing.
    await expect.poll(() => width(handle(page, 'left'))).toBeGreaterThan(220)
    await expect.poll(() => width(handle(page, 'right'))).toBeGreaterThan(260)

    const main = page.locator('main')
    const overflow = await main.evaluate((el) => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    await expect(page.getByRole('button', { name: 'Next verse' })).toBeVisible()
    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(pageOverflow).toBeLessThanOrEqual(1)
  })

  test('resizing the viewport keeps the layout stable', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoApp(page)

    for (const width of [1024, 1440, 820, 375, 1280]) {
      await page.setViewportSize({ width, height: 800 })
      await page.waitForTimeout(150)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1)
    }

    await expect(handle(page, 'left')).toBeVisible()
    await expect(handle(page, 'right')).toBeVisible()
  })

  test('collapse and restore remember a custom width on both sides', async ({ page }) => {
    await gotoApp(page)

    const left = handle(page, 'left')
    const right = handle(page, 'right')

    await dragBy(page, left, 80)
    await dragBy(page, right, -80)
    const leftCustom = await width(left)
    const rightCustom = await width(right)

    await page.getByRole('button', { name: 'Collapse navigation sidebar' }).click()
    await page.getByRole('button', { name: 'Collapse library sidebar' }).click()
    await expect.poll(() => width(left)).toBe(56)
    await expect.poll(() => width(right)).toBe(56)

    await page.getByRole('button', { name: 'Expand navigation sidebar' }).click()
    await page.getByRole('button', { name: 'Expand library sidebar' }).click()
    await expect.poll(() => width(left)).toBe(leftCustom)
    await expect.poll(() => width(right)).toBe(rightCustom)

    await page.reload({ waitUntil: 'domcontentloaded' })
    await focusPage(page)
    await expect.poll(() => width(handle(page, 'left'))).toBe(leftCustom)
    await expect.poll(() => width(handle(page, 'right'))).toBe(rightCustom)
  })
})
