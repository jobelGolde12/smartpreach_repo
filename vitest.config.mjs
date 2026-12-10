import { configDefaults, defineConfig } from 'vitest/config'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@app': path.resolve(__dirname, 'app'),
    },
  },
  test: {
    environment: 'node',
    // Playwright specs are run by `npx playwright test`, not Vitest.
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
  },
})
