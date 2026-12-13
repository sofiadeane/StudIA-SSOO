#!/usr/bin/env node
/**
 * Snapshot del repo del TP → src/course/generated/tp-snapshot.json
 *
 * El repo del TP es SOLO LECTURA: este script únicamente lee archivos y
 * `git rev-parse`. Así el TP Explorer siempre muestra código real, y si el
 * TP cambia alcanza con volver a correr `npm run sync-tp`.
 *
 * Uso: TP_REPO=/ruta/al/tp npm run sync-tp
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const TP = resolve(process.env.TP_REPO ?? join(here, '../../../Tp-dds-CodigoAVoluntad'))
const OUT = join(here, '../src/course/generated/tp-snapshot.json')

const INCLUDE_EXT = new Set(['.js', '.mjs', '.ts', '.json', '.md', '.puml', '.yml', '.yaml', '.sh'])
const INCLUDE_NAMES = new Set(['Dockerfile', '.env.example'])
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.idea', '.vscode'])
const SKIP_FILES = new Set(['package-lock.json'])
const MAX_BYTES = 120_000

/** Rol arquitectónico según la carpeta: lo usa el explorador para colorear. */
function roleOf(path) {
  const p = path.toLowerCase()
  if (p.includes('/controllers/')) return 'controller'
  if (p.includes('/services/')) return 'service'
  if (p.includes('/repositories/')) return 'repository'
  if (p.includes('/models/')) return 'model'
  if (p.includes('/routes/')) return 'route'
  if (p.includes('/middlewares/validations/')) return 'validation'
  if (p.includes('/middlewares/')) return 'middleware'
  if (p.includes('/schemas/')) return 'schema'
  if (p.includes('/errors/')) return 'error'
  if (p.includes('/config/')) return 'config'
  if (p.includes('/dtos/') || p.includes('/dto/')) return 'dto'
  if (p.endsWith('container.js')) return 'container'
  if (p.includes('test')) return 'test'
  if (p.startsWith('docs/')) return 'docs'
  return undefined
}

const files = []

function walk(dir) {
  const node = { name: dir === TP ? '.' : dir.split('/').pop(), path: relative(TP, dir) || '.', kind: 'dir', children: [] }
  for (const name of readdirSync(dir).sort()) {
    if (name === '.DS_Store') continue
    const abs = join(dir, name)
    const st = statSync(abs)
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue
      const child = walk(abs)
      if (child.children.length) node.children.push(child)
      continue
    }
    const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')) : ''
    if (SKIP_FILES.has(name) || (!INCLUDE_EXT.has(ext) && !INCLUDE_NAMES.has(name))) continue
    if (st.size > MAX_BYTES) continue
    const rel = relative(TP, abs)
    const content = readFileSync(abs, 'utf8')
    files.push({ path: rel, lines: content.split('\n').length, content })
    node.children.push({ name, path: rel, kind: 'file', role: roleOf(rel) })
  }
  // Carpetas primero, después archivos.
  node.children.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'dir' ? -1 : 1))
  return node
}

let commit = 'desconocido'
try {
  commit = execFileSync('git', ['-C', TP, 'log', '-1', '--format=%h %s (%cs)'], { encoding: 'utf8' }).trim()
} catch {
  // No es un repo git: seguimos igual.
}

const tree = walk(TP)
mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), commit, tree, files }, null, 0))
console.log(`✓ ${files.length} archivos del TP → ${relative(process.cwd(), OUT)} (${commit})`)
