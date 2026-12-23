import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto('http://localhost:3000/welcome', { waitUntil: 'networkidle' })

const frame = page.locator('div[class*="frame"]:not([class*="frameHint"]):not([class*="frameFoot"]):not([class*="frameBody"]):not([class*="frameGhost"]):not([class*="frameRef"]):not([class*="frameVerse"]):not([class*="frameToggle"]):not([class*="frameMeta"])').first()
const box = await frame.boundingBox()
console.log('box', box)
const section = page.locator('section#reveal')
await section.scrollIntoViewIfNeeded()
await page.waitForTimeout(300)
const b2 = await frame.boundingBox()
console.log('box2', b2)
await page.mouse.move(b2.x + b2.width * 0.5, b2.y + b2.height * 0.5, { steps: 8 })
await page.waitForTimeout(600)
const state = await page.evaluate(() => {
  const f = document.querySelector('div[class*="frame"]')
  const veil = document.querySelector('[class*="veil"]')
  return { inline: f.getAttribute('style'), opacity: getComputedStyle(veil).opacity, mask: getComputedStyle(veil).maskImage, maskSize: getComputedStyle(veil).maskSize }
})
console.log(JSON.stringify(state, null, 1))
await section.screenshot({ path: '/tmp/reveal-section.png' })
console.log('errors', errors)
await browser.close()
