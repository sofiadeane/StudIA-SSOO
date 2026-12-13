/**
 * Temporizador de estudio estilo Pomodoro.
 *
 * - Arranca solo al visitar una sección (y se reinicia si volvés después de
 *   más de 30 minutos sin actividad).
 * - Bloques de 25 min de foco. El botón "Pausa" arranca una pausa de 5 min;
 *   cada 4 pomodoros completos (bloques que llegaron a los 25 min) la pausa
 *   pasa a ser de 20 min y la tarjeta cambia de color.
 * - Si la pausa se pasa de tiempo suena un aviso que va subiendo de tono,
 *   espaciado de a 1 minuto: Get Back Chill → Get Back → Get Back NOW (este
 *   último se repite cada minuto hasta que vuelvas).
 * - Además cuenta el tiempo dentro de la sección actual.
 * - "Apagar por hoy" lo deja quieto y en silencio (sin avisos ni sonidos)
 *   hasta que vuelvas a tocar "Empezar", aunque pasen horas o recargues.
 *
 * Todo se calcula con marcas de tiempo (no con ticks), así sobrevive a
 * recargas y a pestañas en segundo plano. Se guarda en localStorage solo
 * como comodidad: si no hay storage, igual funciona en la sesión.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { playSound, stopSound } from './sounds'
import s from './Layout.module.css'

const MIN = 60_000
const FOCUS_MS = 25 * MIN
const SHORT_BREAK_MS = 5 * MIN
const LONG_BREAK_MS = 20 * MIN
const POMODOROS_PER_LONG = 4
const IDLE_RESET_MS = 30 * MIN
const KEY = 'studia:pomodoro:v2'

type Phase = 'foco' | 'pausa'

interface TimerState {
  phase: Phase
  /** Inicio de la fase actual (ms), corrido por el tiempo en pausa manual. */
  startedAt: number
  /** Si está detenido manualmente, desde cuándo. */
  pausedAt?: number
  /** Duración objetivo de la fase actual. */
  target: number
  /** Pomodoros completos (bloques de foco que llegaron a los 25 min). */
  completed: number
  /** La pausa actual es la larga (cada 4 pomodoros). */
  long?: boolean
  /** Última vez que la app estuvo abierta (para detectar inactividad). */
  lastSeen: number
  /** Apagado a mano ("para ir a dormir"): no corre, no avisa, no suena. */
  off?: boolean
}

const fresh = (now: number): TimerState => ({ phase: 'foco', startedAt: now, target: FOCUS_MS, completed: 0, lastSeen: now })

function load(now: number): TimerState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as TimerState | null
    if (raw && typeof raw.startedAt === 'number' && typeof raw.completed === 'number' && (raw.off || now - (raw.lastSeen ?? 0) < IDLE_RESET_MS)) return raw
  } catch {
    // sin storage: arranca de cero
  }
  return fresh(now)
}

function save(t: TimerState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t))
  } catch {
    // ignorado: es solo una comodidad
  }
}

const elapsed = (t: TimerState, now: number) => (t.pausedAt ?? now) - t.startedAt

/** Si el bloque de foco actual ya cuenta como pomodoro completo, cuántos habría en total y si toca la pausa larga. */
function nextBreak(t: TimerState, now: number) {
  const doneNow = t.phase === 'foco' && elapsed(t, now) >= FOCUS_MS
  const completed = t.completed + (doneNow ? 1 : 0)
  const long = doneNow && completed % POMODOROS_PER_LONG === 0
  return { completed, long, target: long ? LONG_BREAK_MS : SHORT_BREAK_MS }
}

/** Nivel de aviso cuando la pausa se pasó: 0 = chill, 1 = get back, 2+ = NOW (uno por minuto). */
function overdueLevel(t: TimerState, now: number) {
  if (t.phase !== 'pausa' || t.pausedAt) return -1
  const over = elapsed(t, now) - t.target
  return over < 0 ? -1 : Math.floor(over / MIN)
}

const fmt = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const sec = total % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

export function FocusTimer() {
  const { pathname } = useLocation()
  const [now, setNow] = useState(() => Date.now())
  const [t, setT] = useState<TimerState>(() => load(Date.now()))
  const [section, setSection] = useState(() => ({ path: pathname, at: Date.now() }))
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)
  const title = useRef(document.title)
  const notified = useRef<string | null>(null)
  const warned = useRef<{ startedAt: number; level: number } | null>(null)

  // Arranca/reinicia al visitar una sección (ajuste de estado durante el render).
  if (section.path !== pathname) {
    const n = now
    setSection({ path: pathname, at: n })
    setT((cur) => (!cur.off && n - cur.lastSeen >= IDLE_RESET_MS ? fresh(n) : cur))
  }
  const sectionStart = section.at

  useEffect(() => {
    const id = window.setInterval(() => {
      const n = Date.now()
      setNow(n)
      // "Última vez vista", para reiniciar tras inactividad (cada ~15 s alcanza).
      setT((cur) => (cur.pausedAt || n - cur.lastSeen < 15_000 ? cur : { ...cur, lastSeen: n }))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => save(t), [t])

  const el = elapsed(t, now)
  const over = el >= t.target
  const paused = !!t.pausedAt
  const nb = nextBreak(t, now)
  const breakMin = nb.target / MIN
  // La tarjeta cambia de color cuando toca (o está corriendo) la pausa larga.
  const longMode = t.phase === 'pausa' ? !!t.long : nb.long
  const level = overdueLevel(t, now)

  // Aviso en el título de la pestaña cuando toca cambiar de fase.
  useEffect(() => {
    const base = title.current
    if (over && !paused) document.title = t.phase === 'foco' ? '☕ Pausa recomendada · Studia' : '▶ Volvé al foco · Studia'
    else document.title = base
    return () => {
      document.title = base
    }
  }, [over, paused, t.phase])

  // Sonido corto cuando el bloque de foco llega a su fin (o a los 5 min extra).
  useEffect(() => {
    if (t.phase !== 'foco' || !over || paused) return
    const key = `${t.startedAt}:${t.target}`
    if (notified.current === key) return
    notified.current = key
    playSound('notification')
  }, [t.phase, t.startedAt, t.target, over, paused])

  // La pausa se pasó de tiempo: Get Back Chill → Get Back → Get Back NOW, de a 1 minuto.
  useEffect(() => {
    if (level < 0) return
    const w = warned.current
    if (w && w.startedAt === t.startedAt && w.level >= level) return
    warned.current = { startedAt: t.startedAt, level }
    playSound(level === 0 ? 'getBackChill' : level === 1 ? 'getBack' : 'getBackNow')
  }, [level, t.startedAt])

  const startBreak = useCallback(() => {
    const n = Date.now()
    setT((cur) => {
      const b = nextBreak(cur, n)
      return { phase: 'pausa', startedAt: n, target: b.target, completed: b.completed, long: b.long, lastSeen: n }
    })
  }, [])
  const startFocus = useCallback(() => {
    const n = Date.now()
    stopSound()
    setT((cur) => ({ phase: 'foco', startedAt: n, target: FOCUS_MS, completed: cur.completed, lastSeen: n }))
  }, [])
  const extend = () => {
    setT((cur) => ({ ...cur, target: elapsed(cur, Date.now()) + 5 * MIN }))
    setDismissedAt(null)
  }
  const togglePause = () => {
    const n = Date.now()
    setT((cur) => (cur.pausedAt ? { ...cur, startedAt: cur.startedAt + (n - cur.pausedAt), pausedAt: undefined, lastSeen: n } : { ...cur, pausedAt: n, lastSeen: n }))
  }
  const reset = () => setT(fresh(Date.now()))
  const turnOff = () => {
    const n = Date.now()
    stopSound()
    setDismissedAt(null)
    setT((cur) => ({ ...cur, off: true, pausedAt: cur.pausedAt ?? n, lastSeen: n }))
  }
  const turnOn = () => setT(fresh(Date.now()))

  const remaining = t.target - el
  const pct = Math.min(1, el / t.target)
  const showToast = over && !paused && dismissedAt !== t.startedAt
  // Puntitos del ciclo actual de 4 pomodoros (si la pausa larga está corriendo, se ven los 4 llenos).
  const inCycle = t.phase === 'pausa' && t.long ? POMODOROS_PER_LONG : t.completed % POMODOROS_PER_LONG

  if (t.off) {
    return (
      <div className={s.timer} data-off>
        <div className={s.sideRow}>
          <span>Temporizador apagado</span>
          <b>{t.completed > 0 ? `🍅 ${t.completed}` : '—'}</b>
        </div>
        <div className={s.timerBtns}>
          <button type="button" onClick={turnOn}>
            ▶ Empezar a estudiar
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={s.timer} data-phase={t.phase} data-over={over || undefined} data-long={longMode || undefined}>
        <div className={s.sideRow}>
          <span>{t.phase === 'foco' ? 'Foco' : t.long ? 'Pausa larga' : 'Pausa'}</span>
          <b className={s.timerClock} aria-live="off">
            {over ? `+${fmt(-remaining)}` : fmt(remaining)}
          </b>
        </div>
        <div className={s.sideBar} data-phase={t.phase}>
          <span style={{ width: `${Math.round(pct * 100)}%` }} />
        </div>
        <div className={s.sideRow}>
          <span>Pomodoros completos</span>
          <span className={s.cycle} aria-label={`${t.completed} pomodoros completos; ${inCycle} de ${POMODOROS_PER_LONG} hacia la pausa larga`}>
            {Array.from({ length: POMODOROS_PER_LONG }, (_, i) => (
              <i key={i} data-on={i < inCycle || undefined} aria-hidden />
            ))}
            <b>{t.completed}</b>
          </span>
        </div>
        <div className={s.sideRow}>
          <span>En esta sección</span>
          <b>{fmt(now - sectionStart)}</b>
        </div>
        <div className={s.timerBtns}>
          {t.phase === 'foco' ? (
            <>
              <button type="button" onClick={startBreak} title={nb.long ? '4 pomodoros completos: pausa larga' : 'Arranca una pausa'}>
                ☕ Pausa · {breakMin} min
              </button>
              <button type="button" onClick={togglePause} aria-pressed={paused} title={paused ? 'Reanudar el foco' : 'Detener el reloj'} aria-label={paused ? 'Reanudar' : 'Detener'}>
                {paused ? '▶' : '❚❚'}
              </button>
              <button type="button" onClick={reset} title="Reiniciar el bloque de foco" aria-label="Reiniciar">
                ↺
              </button>
            </>
          ) : (
            <button type="button" onClick={startFocus}>
              ▶ Volver al foco
            </button>
          )}
        </div>
        <button type="button" className={s.timerOff} onClick={turnOff} title="Detiene todo, sin avisos ni sonidos, hasta que lo vuelvas a encender">
          ⏻ Apagar por hoy
        </button>
      </div>

      {showToast && (
        <div className={s.toast} role="alert" data-phase={t.phase} data-long={longMode || undefined}>
          {t.phase === 'foco' ? (
            <>
              <b>{nb.long ? `${nb.completed} pomodoros completos: tomate una pausa larga` : 'Llevás 25 min de foco'}</b>
              <p>
                {nb.long
                  ? 'Levantate, tomá agua, alejate de la pantalla 20 minutos. Lo que estudiaste se consolida en la pausa.'
                  : 'Pausa de 5 minutos: parate, estirate, mirá lejos. Volvés con la cabeza más fresca.'}
              </p>
              <div className={s.toastBtns}>
                <button type="button" onClick={startBreak}>
                  ☕ Empezar pausa ({breakMin} min)
                </button>
                <button type="button" onClick={extend}>
                  5 min más
                </button>
              </div>
            </>
          ) : (
            <>
              <b>Terminó la pausa</b>
              <p>Arrancá otro bloque de 25 minutos. Si podés, empezá repasando lo último que viste.</p>
              <div className={s.toastBtns}>
                <button type="button" onClick={startFocus}>
                  ▶ Volver al foco
                </button>
                <button type="button" onClick={() => setDismissedAt(t.startedAt)}>
                  Ahora no
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
