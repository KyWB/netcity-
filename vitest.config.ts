import { defineConfig } from 'vitest/config'

// Standalone from vite.config.ts so the Tailwind/React plugins aren't loaded
// for the pure-logic unit tests.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
