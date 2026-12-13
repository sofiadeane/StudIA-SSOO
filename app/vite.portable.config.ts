import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Build portable: un solo index.html (JS, CSS y fuentes adentro) que se abre con doble clic. */
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  build: { outDir: 'dist-portable', assetsInlineLimit: 100_000_000, cssCodeSplit: false },
})
