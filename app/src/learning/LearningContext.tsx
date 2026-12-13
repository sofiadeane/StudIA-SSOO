/**
 * Conecta el reducer de aprendizaje con React y con el repositorio.
 *
 * - Hidrata al montar.
 * - Guarda con debounce; los hitos (lección estudiada, diagnóstico,
 *   simulacro, bloque del plan) se guardan y registran en el servidor al
 *   instante.
 * - Expone el estado de sincronización para mostrarlo en la interfaz.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { emptyLearning, learningReducer, mergeLearning, normalizeLearning, type LearningAction, type LearningState } from './state'
import type { StudentId } from './profiles'

export type SyncStatus = 'cargando' | 'servidor' | 'guardando' | 'solo-local'

/** Un hito que se agrega al registro permanente del servidor. */
export interface Milestone {
  type: string
  id?: string
  score?: number
  at: string
}

export interface LearningRepository {
  load(): Promise<LearningState>
  save(state: LearningState): Promise<void>
  /** Registro append-only de hitos (opcional). */
  record?(m: Milestone): Promise<void>
  /** Marca/desmarca un módulo como 100% completado en el servidor (PUT/DELETE /api/modulos/:id/completado). */
  completeModule?(id: string, done: boolean): Promise<boolean>
  onStatus?(cb: (s: SyncStatus, savedAt?: string) => void): void
}

const KEY = 'studia:curso:v2'
const PENDING = 'studia:eventos-pendientes'

export class LocalStorageLearningRepository implements LearningRepository {
  private readonly storage: Storage | undefined
  private readonly key: string
  private readonly legacyKey?: string
  constructor(storage?: Storage, key: string = KEY, legacyKey?: string) {
    this.key = key
    this.legacyKey = legacyKey
    try {
      this.storage = storage ?? window.localStorage
    } catch {
      this.storage = undefined
    }
  }
  async load() {
    try {
      const raw = this.storage?.getItem(this.key)
      if (raw) return normalizeLearning(JSON.parse(raw))
      const legacy = this.legacyKey ? this.storage?.getItem(this.legacyKey) : undefined
      return normalizeLearning(legacy ? JSON.parse(legacy) : undefined)
    } catch {
      return normalizeLearning(undefined)
    }
  }
  async save(state: LearningState) {
    try {
      this.storage?.setItem(this.key, JSON.stringify(state))
    } catch {
      // Storage lleno o bloqueado: la sesión sigue igual.
    }
  }
}

/**
 * Persiste en el servidor local (server/progressApi.mjs) y usa localStorage
 * como copia de respaldo. Si el servidor no responde, la app sigue andando y
 * reintenta en cada guardado; los hitos quedan en cola hasta poder enviarse.
 */
export class ServerLearningRepository implements LearningRepository {
  private readonly local: LocalStorageLearningRepository
  private listener: ((s: SyncStatus, savedAt?: string) => void) | undefined
  private readonly base: string
  private readonly studentId: StudentId

  constructor(base = './api', studentId: StudentId = 'sofia') {
    this.base = base
    this.studentId = studentId
    this.local = new LocalStorageLearningRepository(undefined, `studia:curso:v3:${studentId}`, studentId === 'sofia' ? KEY : undefined)
  }

  onStatus(cb: (s: SyncStatus, savedAt?: string) => void) {
    this.listener = cb
  }

  private emit(s: SyncStatus, savedAt?: string) {
    this.listener?.(s, savedAt)
  }

  private async req(path: string, init?: RequestInit) {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 4000)
    try {
      const separator = path.includes('?') ? '&' : '?'
      return await fetch(`${this.base}${path}${separator}studentId=${encodeURIComponent(this.studentId)}`, { ...init, signal: ctrl.signal, headers: { 'Content-Type': 'application/json' } })
    } finally {
      clearTimeout(t)
    }
  }

  async load(): Promise<LearningState> {
    const local = await this.local.load()
    try {
      const res = await this.req('/progreso')
      if (res.status !== 200 && res.status !== 204) throw new Error(`HTTP ${res.status}`)
      if (res.status === 200 && !(res.headers.get('content-type') ?? '').includes('json')) throw new Error('El servidor no tiene la API de progreso')
      // Nunca pisar: se fusiona lo del servidor con lo de este navegador.
      const merged = res.status === 200 ? mergeLearning(normalizeLearning(await res.json()), local) : local
      await this.save(merged)
      return merged
    } catch {
      this.emit('solo-local')
      return local
    }
  }

  async save(state: LearningState) {
    await this.local.save(state)
    this.emit('guardando')
    try {
      const res = await this.req('/progreso', { method: 'POST', body: JSON.stringify(state) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      this.emit('servidor', new Date().toISOString())
      void this.flushPending()
    } catch {
      this.emit('solo-local')
    }
  }

  async completeModule(id: string, done: boolean) {
    try {
      const res = await this.req(`/modulos/${encodeURIComponent(id)}/completado`, { method: done ? 'PUT' : 'DELETE' })
      return res.ok
    } catch {
      return false
    }
  }

  async record(m: Milestone) {
    const pending = this.pending()
    pending.push(m)
    this.setPending(pending)
    await this.flushPending()
  }

  private pending(): Milestone[] {
    try {
      return JSON.parse(localStorage.getItem(`${PENDING}:${this.studentId}`) ?? '[]')
    } catch {
      return []
    }
  }
  private setPending(xs: Milestone[]) {
    try {
      localStorage.setItem(`${PENDING}:${this.studentId}`, JSON.stringify(xs))
    } catch {
      // sin storage: el hito igual queda reflejado en el estado completo
    }
  }
  private flushing = false
  private async flushPending() {
    if (this.flushing) return
    this.flushing = true
    try {
      let xs = this.pending()
      while (xs.length) {
        const res = await this.req('/eventos', { method: 'POST', body: JSON.stringify(xs[0]) })
        if (!res.ok) break
        xs = xs.slice(1)
        this.setPending(xs)
      }
    } catch {
      // se reintenta en el próximo guardado
    } finally {
      this.flushing = false
    }
  }
}

export class MemoryLearningRepository implements LearningRepository {
  state: LearningState | undefined
  async load() {
    return normalizeLearning(this.state)
  }
  async save(state: LearningState) {
    this.state = state
  }
}

/** Acciones que son hitos: se registran y se guardan sin esperar el debounce. */
function milestoneOf(a: LearningAction): Milestone | null {
  const at = new Date().toISOString()
  switch (a.type) {
    case 'lesson/done':
      return { type: 'leccion-estudiada', id: a.id, at }
    case 'lesson/undo':
      return { type: 'leccion-desmarcada', id: a.id, at }
    case 'module/diagnostic':
      return { type: 'diagnostico', id: a.id, score: a.score, at }
    case 'exam/finish':
      return { type: 'simulacro', id: a.id, score: a.result.total, at }
    case 'plan/toggle':
      return { type: 'bloque-plan', id: a.id, at }
    case 'reset':
      return { type: 'progreso-reiniciado', at }
    default:
      return null
  }
}

interface Ctx {
  state: LearningState
  dispatch: (a: LearningAction) => void
  ready: boolean
  sync: { status: SyncStatus; savedAt?: string }
  /** Marca un módulo como 100% completado a mano (o quita la marca). */
  setModuleComplete: (id: string, done: boolean) => void
}

const LearningCtx = createContext<Ctx | null>(null)

export function LearningProvider({ repo, children }: { repo: LearningRepository; children: ReactNode }) {
  const [state, rawDispatch] = useReducer(learningReducer, undefined, emptyLearning)
  const [ready, setReady] = useState(false)
  const [sync, setSync] = useState<Ctx['sync']>({ status: 'cargando' })
  const hydrated = useRef(false)
  const urgent = useRef(false)

  useEffect(() => {
    repo.onStatus?.((status, savedAt) => setSync((cur) => ({ status, savedAt: savedAt ?? cur.savedAt })))
    let alive = true
    repo.load().then((loaded) => {
      if (!alive) return
      rawDispatch({ type: 'hydrate', state: loaded })
      hydrated.current = true
      setReady(true)
      setSync((cur) => (cur.status === 'cargando' ? { status: 'solo-local' } : cur))
    })
    return () => {
      alive = false
    }
  }, [repo])

  const dispatch = useCallback(
    (a: LearningAction) => {
      const m = milestoneOf(a)
      if (m) {
        urgent.current = true
        void repo.record?.(m)
      }
      rawDispatch(a)
    },
    [repo],
  )

  useEffect(() => {
    if (!hydrated.current) return
    const delay = urgent.current ? 0 : 400
    urgent.current = false
    const t = setTimeout(() => repo.save(state), delay)
    return () => clearTimeout(t)
  }, [state, repo])

  // Antes de cerrar la pestaña, último intento de guardado.
  useEffect(() => {
    const onHide = () => {
      if (hydrated.current && document.visibilityState === 'hidden') void repo.save(state)
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [state, repo])

  const setModuleComplete = useCallback(
    (id: string, done: boolean) => {
      rawDispatch({ type: 'module/complete', id, done })
      urgent.current = true
      void (async () => {
        // El endpoint registra el hito; si no hay servidor, queda en la cola local.
        const ok = (await repo.completeModule?.(id, done)) ?? false
        if (!ok) await repo.record?.({ type: done ? 'modulo-completado' : 'modulo-desmarcado', id, at: new Date().toISOString() })
      })()
    },
    [repo],
  )

  const value = useMemo(() => ({ state, dispatch, ready, sync, setModuleComplete }), [state, dispatch, ready, sync, setModuleComplete])
  return <LearningCtx.Provider value={value}>{children}</LearningCtx.Provider>
}

export function useLearning(): Ctx {
  const ctx = useContext(LearningCtx)
  if (!ctx) throw new Error('useLearning debe usarse dentro de <LearningProvider>')
  return ctx
}
