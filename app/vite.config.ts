import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
// @ts-expect-error módulo JS sin tipos (server/progressApi.mjs)
import { progressApi } from './server/progressApi.mjs'

/** Monta la API de progreso (/api/*) en el dev server y en `vite preview`. */
function progressServer(): Plugin {
  return {
    name: 'studia-progress-api',
    configureServer: (server) => void server.middlewares.use(progressApi),
    configurePreviewServer: (server) => void server.middlewares.use(progressApi),
  }
}

export default defineConfig({
  // Rutas relativas: el build funciona servido desde cualquier subcarpeta.
  base: './',
  plugins: [react(), progressServer()],
})
