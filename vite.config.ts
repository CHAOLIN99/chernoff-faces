import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative asset URLs so the build works under the GitHub Pages subpath.
  base: './',
  test: { include: ['src/**/*.test.ts'] },
})
