import { defineConfig } from 'vitest/config'

// Config de tests separada: vitest trae su propio vite y sus tipos no coinciden con los del build.
export default defineConfig({
  test: { environment: 'jsdom' },
})
