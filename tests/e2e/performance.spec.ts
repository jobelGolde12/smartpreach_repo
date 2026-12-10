import { test, expect, type Page } from '@playwright/test'
import { gotoApp, searchFor } from './helpers'

/**
 * Samples the interval between animation frames while a drag is in flight.
 * Sidebar resizing writes a CSS variable and lets the browser re-layout, so a
 * long verse plus a full book list is the worst realistic paint load.
 */
async function startFrameSampling(page: Page) {
  await page.evaluate(() => {
    const samples: number[] = []
    let last = performance.now()
    ;(window as unknown as { __frameSamples: number[] }).__frameSamples = samples

    const tick = (now: number) => {
      samples.push(now - last)
      last = now
      const id = requestAnimationFrame(tick)
      ;(window as unknown as { __frameId: number }).__frameId = id
    }
    ;(window as unknown as { __frameId: number }).__frameId = requestAnimationFrame(tick)
  })
}

async function stopFrameSampling(page: Page) {
  return page.evaluate(() => {
    cancelAnimationFrame((window as unknown as { __frameId: number }).__frameId)
    const samples = (window as unknown as { __frameSamples: number[] }).__frameSamples
    const sorted = [...samples].sort((a, b) => a - b)
    const at = (fraction: number) => sorted[Math.min(sorted.length - 1, Math.round(fraction * (sorted.length - 1)))]
    return {
      frames: samples.length,
      median: at(0.5),
      p95: at(0.95),
      max: sorted[sorted.length - 1],
      over50ms: samples.filter((ms) => ms > 50).length,
    }
  })
}

test('dragging a divider stays smooth with a long verse and book list open', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await gotoApp(page)

  // The longest verse in the canon, so the centre has the most text to reflow.
  await searchFor(page, 'Esther 8:9')
  await expect(page.getByRole('main')).toContainText('Mordecai')

  // Open the books list so the sidebar has a full-height list to relayout.
  await page.getByRole('button', { name: 'Bible Navigator' }).click()
  await expect(page.getByPlaceholder('Search books...')).toBeVisible()

  const handle = page.locator('[data-sidebar-resize-handle="left"]')
  const box = await handle.boundingBox()
  if (!box) throw new Error('left resize handle is not visible')
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2

  await page.mouse.move(x, y)
  await page.mouse.down()
  await startFrameSampling(page)

  // Two seconds of continuous 1px movements, the way a trackpad drag arrives.
  for (let step = 0; step < 240; step += 1) {
    await page.mouse.move(x + (step % 160), y)
    await page.waitForTimeout(6)
  }

  const metrics = await stopFrameSampling(page)
  await page.mouse.up()

  const fps = metrics.frames === 0 ? 0 : Math.round(1000 / metrics.median)
  testInfo.annotations.push({
    type: 'drag performance',
    description: `${metrics.frames} frames at 1440px | median ${metrics.median.toFixed(1)}ms (~${fps}fps) | p95 ${metrics.p95.toFixed(1)}ms | max ${metrics.max.toFixed(1)}ms | ${metrics.over50ms} frames over 50ms`,
  })
  console.log('[drag performance]', JSON.stringify(metrics))

  // Budgets are deliberately loose: `next dev` compiles on demand and the suite
  // runs several browser workers, so a frame interval here includes scheduler
  // contention. Run this file alone for a clean profile.
  expect(metrics.frames).toBeGreaterThan(30)
  expect(metrics.p95).toBeLessThanOrEqual(100)
  expect(metrics.max).toBeLessThanOrEqual(400)
})
