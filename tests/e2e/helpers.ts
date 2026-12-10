import { expect, type Page } from '@playwright/test'

export const searchBox = (page: Page) =>
  page.getByRole('combobox', { name: 'Search Bible verses' })

/** Opens a route and waits until the app shell is interactive. */
export async function gotoApp(page: Page, path = '/') {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await expect(searchBox(page)).toBeVisible()
  // The workspace flags itself once sidebar state has been read from storage.
  await page
    .locator('[data-layout-ready="true"]')
    .waitFor({ timeout: 5_000 })
    .catch(() => {})
}

/** Types a query into the search box and submits it like a user would. */
export async function searchFor(page: Page, query: string) {
  const box = searchBox(page)
  await box.click()
  await box.fill(query)
  await box.press('Enter')
}

/**
 * Moves focus out of the search input so single-key shortcuts are not typed into it.
 * Clicks away from the left edge, where the sidebar resize handle overlaps `main`.
 */
export async function focusPage(page: Page) {
  await page.locator('main').click({ position: { x: 200, y: 200 } })
}

/** The Next.js dev-mode badge floats over the bottom-left of the screen and eats taps. */
export async function hideDevOverlay(page: Page) {
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
}

// Verse text can contain line breaks between words, and regexes (unlike strings) are not
// whitespace-normalised by Playwright, so every gap is matched with \s+.
export const JOHN_3_16 = /For\s+God\s+so\s+loved\s+the\s+world/i
export const JOHN_3_17 = /sent\s+not\s+his\s+Son\s+into\s+the\s+world\s+to\s+condemn/i
export const ROMANS_8_28 = /all\s+things\s+work\s+together\s+for\s+good/i
