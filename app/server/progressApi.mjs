/**
 * API de progreso (uso personal, una sola estudiante).
 *
 * Persiste en disco, dentro de app/data/:
 *   progreso.json        estado completo (se reescribe de forma atómica)
 *   eventos.jsonl        registro append-only de hitos (lección estudiada,
 *                        diagnóstico, simulacro…): nunca se borra
 *   backups/AAAA-MM-DD.json  una copia del estado por día
 *
 * Endpoints:
 *   GET  /api/progreso   → 200 con el estado | 204 si todavía no hay nada
 *   POST /api/progreso   → guarda el estado completo → 204
 *   POST /api/eventos    → agrega un hito al registro → 201
 *   GET  /api/eventos    → 200 con los últimos hitos (máx. 500)
 *   PUT    /api/modulos/:id/completado → marca el módulo como 100% completado
 *                                        a mano → 200 con el registro del módulo
 *   DELETE /api/modulos/:id/completado → quita esa marca → 200
 *
 *   Ej.: curl -X PUT http://localhost:5173/api/modulos/m03/completado
 *
 * Es un middleware estilo connect: lo usan `vite dev`, `vite preview`
 * (ver vite.config.ts) y el servidor standalone (server/serve.mjs).
 */
import { appendFile, copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const DATA_DIR = resolve(process.env.STUDIA_DATA ?? join(here, '../data'))
const STATE = join(DATA_DIR, 'progreso.json')
const EVENTS = join(DATA_DIR, 'eventos.jsonl')
const BACKUPS = join(DATA_DIR, 'backups')
const MAX_BODY = 5 * 1024 * 1024

function pathsFor(studentId) {
  if (!studentId) return { state: STATE, events: EVENTS, backups: BACKUPS }
  if (!/^[a-z][a-z0-9_-]{0,30}$/.test(studentId)) return null
  const dir = join(DATA_DIR, 'profiles', studentId)
  return { state: join(dir, 'progreso.json'), events: join(dir, 'eventos.jsonl'), backups: join(dir, 'backups') }
}

function requestScope(req) {
  const parsed = new URL(req.url ?? '/', 'http://localhost')
  return { pathname: parsed.pathname, paths: pathsFor(parsed.searchParams.get('studentId')) }
}

async function ensureDirs(paths) {
  await mkdir(paths.backups, { recursive: true })
}

function readBody(req) {
  return new Promise((ok, fail) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) {
        fail(Object.assign(new Error('Payload demasiado grande'), { status: 413 }))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => ok(Buffer.concat(chunks).toString('utf8')))
    req.on('error', fail)
  })
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Cache-Control', 'no-store')
  if (body === undefined) return res.end()
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

const today = () => new Date().toISOString().slice(0, 10)

let tmpCounter = 0
async function writeStateNow(paths, json) {
  await ensureDirs(paths)
  // Escritura atómica: si el proceso se corta a la mitad, no queda un JSON roto.
  const tmp = `${paths.state}.${process.pid}.${++tmpCounter}.tmp`
  await writeFile(tmp, json)
  await rename(tmp, paths.state)
  const backup = join(paths.backups, `${today()}.json`)
  if (!existsSync(backup)) await copyFile(paths.state, backup)
  else await writeFile(backup, json)
}

// Las escrituras se encolan: dos guardados simultáneos nunca se pisan.
let queue = Promise.resolve()
function enqueue(job) {
  const next = queue.then(job)
  queue = next.catch(() => {})
  return next
}

async function readState(paths) {
  if (!existsSync(paths.state)) return null
  try {
    return JSON.parse(await readFile(paths.state, 'utf8'))
  } catch {
    return null
  }
}

const emptyState = () => ({ version: 2, lessonsSeen: {}, lessonsDone: {}, exercises: {}, written: {}, modules: {}, exams: {}, examSessions: {}, planDone: {}, activity: {}, dailyGoal: 15 })

/** Última modificación de un registro de módulo (misma regla que src/learning/state.ts). */
const stamp = (r) => [r?.updatedAt, r?.diagnosticAt, r?.skipAttempt, r?.completedAt].filter(Boolean).sort().at(-1) ?? ''

/**
 * Los registros de módulo se fusionan con lo que ya está en disco: así un
 * navegador con un estado viejo no borra un módulo marcado vía API.
 */
function mergeModules(incoming, current) {
  const out = { ...(incoming ?? {}) }
  for (const [id, rec] of Object.entries(current ?? {})) if (!out[id] || stamp(rec) > stamp(out[id])) out[id] = rec
  return out
}

function saveState(paths, parsed) {
  return enqueue(async () => {
    const current = await readState(paths)
    const merged = current?.modules ? { ...parsed, modules: mergeModules(parsed.modules, current.modules) } : parsed
    await writeStateNow(paths, JSON.stringify(merged, null, 1))
  })
}

function setModuleComplete(paths, id, done) {
  return enqueue(async () => {
    const st = (await readState(paths)) ?? emptyState()
    const at = new Date().toISOString()
    const rec = { ...(st.modules?.[id] ?? {}), updatedAt: at }
    if (done) rec.completedAt = at
    else delete rec.completedAt
    st.modules = { ...(st.modules ?? {}), [id]: rec }
    await writeStateNow(paths, JSON.stringify(st, null, 1))
    return rec
  })
}

let eventQueue = Promise.resolve()
function appendEvent(paths, line) {
  const next = eventQueue.then(async () => {
    await ensureDirs(paths)
    await appendFile(paths.events, line)
  })
  eventQueue = next.catch(() => {})
  return next
}

export async function progressApi(req, res, next) {
  const { pathname, paths } = requestScope(req)
  if (!pathname.startsWith('/api/') || !paths) return next?.()
  try {
    if (pathname === '/api/progreso' && req.method === 'GET') {
      if (!existsSync(paths.state)) return send(res, 204)
      return send(res, 200, JSON.parse(await readFile(paths.state, 'utf8')))
    }
    if (pathname === '/api/progreso' && req.method === 'POST') {
      const raw = await readBody(req)
      const parsed = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 2) return send(res, 400, { error: 'Estado inválido' })
      await saveState(paths, parsed)
      return send(res, 204)
    }
    if (pathname === '/api/eventos' && req.method === 'POST') {
      const ev = JSON.parse(await readBody(req))
      if (!ev || typeof ev.type !== 'string') return send(res, 400, { error: 'Evento inválido' })
      await appendEvent(paths, JSON.stringify({ ...ev, recibido: new Date().toISOString() }) + '\n')
      return send(res, 201, { ok: true })
    }
    if (pathname === '/api/eventos' && req.method === 'GET') {
      if (!existsSync(paths.events)) return send(res, 200, [])
      const lines = (await readFile(paths.events, 'utf8')).trim().split('\n').filter(Boolean)
      return send(res, 200, lines.slice(-500).map((l) => JSON.parse(l)))
    }
    const mod = pathname.match(/^\/api\/modulos\/([a-z0-9-]{1,40})\/completado$/)
    if (mod && (req.method === 'PUT' || req.method === 'POST' || req.method === 'DELETE')) {
      const done = req.method !== 'DELETE'
      const rec = await setModuleComplete(paths, mod[1], done)
      const at = new Date().toISOString()
      await appendEvent(paths, JSON.stringify({ type: done ? 'modulo-completado' : 'modulo-desmarcado', id: mod[1], at, recibido: at }) + '\n')
      return send(res, 200, { id: mod[1], ...rec })
    }
    return send(res, 404, { error: 'No existe ese endpoint' })
  } catch (err) {
    const status = err?.status ?? (err instanceof SyntaxError ? 400 : 500)
    console.error('[progreso]', err)
    return send(res, status, { error: status === 400 ? 'JSON inválido' : 'Error guardando el progreso' })
  }
}
