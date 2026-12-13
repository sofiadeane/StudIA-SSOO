#!/usr/bin/env node
/**
 * Servidor standalone: sirve la app compilada (dist/) + la API de progreso.
 * Uso: npm run build && npm run serve   →   http://localhost:4321
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DATA_DIR, progressApi } from './progressApi.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const DIST = join(here, '../dist')
const PORT = Number(process.env.PORT ?? 4321)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
}

createServer((req, res) => {
  progressApi(req, res, () => {
    const path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '')
    let file = join(DIST, path)
    if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html')
    if (!existsSync(file)) {
      res.statusCode = 503
      return res.end('Falta compilar: npm run build')
    }
    res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
    createReadStream(file).pipe(res)
  })
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Studia en http://localhost:${PORT} · progreso en ${DATA_DIR}`)
})
