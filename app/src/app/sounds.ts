/**
 * Efectos de sonido de la plataforma (archivos en public/sonidos).
 *
 * - fail: al equivocarse en un ejercicio (uno al azar entre 5).
 * - finish: al completar un módulo (uno al azar).
 * - getBackChill / getBack / getBackNow: cuando la pausa se pasa de tiempo.
 * - notification: cuando el bloque de foco termina y se recomienda la pausa.
 *
 * Cada sonido dura 3 segundos como máximo (los más largos se cortan con un
 * fundido corto).
 *
 * Si el navegador bloquea el audio (por ejemplo, antes de cualquier clic en la
 * página) el error se ignora: el sonido es un extra, nunca rompe nada.
 */
import { preferences } from '../course/preferences'

const BASE = `${import.meta.env.BASE_URL}sonidos/`

const SOUNDS = {
  fail: ['fail1', 'fail2', 'fail3', 'fail4', 'fail5'],
  finish: ['finish_module1', 'finish_module2', 'finish_module3'],
  getBackChill: ['get_back_chill'],
  getBack: ['get_back'],
  getBackNow: ['get_back_NOW'],
  notification: ['notification'],
} as const

export type SoundName = keyof typeof SOUNDS

/** Ningún sonido dura más que esto; el final se apaga con un fundido corto. */
const MAX_MS = 3000
const FADE_MS = 400

let current: HTMLAudioElement | null = null
let timers: number[] = []

function clearTimers() {
  timers.forEach((id) => window.clearTimeout(id))
  timers = []
}

/** Corta el sonido que esté sonando (por ejemplo, al volver al foco). */
export function stopSound() {
  clearTimers()
  current?.pause()
  current = null
}

/** Reproduce un sonido (al azar si hay varias versiones), 3 s como máximo. Corta el anterior para que no se pisen. */
export function playSound(name: SoundName) {
  if (!preferences.sounds || typeof Audio === 'undefined') return
  const options = SOUNDS[name]
  const file = options[Math.floor(Math.random() * options.length)]
  try {
    stopSound()
    const audio = new Audio(`${BASE}${file}.mp3`)
    current = audio
    void audio.play().catch(() => {
      // autoplay bloqueado o archivo faltante: se ignora
    })
    // Fundido de salida en los últimos 400 ms y corte a los 3 s, contados desde que empieza a sonar.
    audio.addEventListener(
      'playing',
      () => {
        if (current !== audio) return
        const steps = 8
        for (let i = 1; i <= steps; i++) {
          timers.push(
            window.setTimeout(() => {
              audio.volume = Math.max(0, 1 - i / steps)
            }, MAX_MS - FADE_MS + (FADE_MS * i) / steps),
          )
        }
        timers.push(
          window.setTimeout(() => {
            audio.pause()
            if (current === audio) current = null
          }, MAX_MS),
        )
      },
      { once: true },
    )
  } catch {
    // sin soporte de audio
  }
}

// ─── Efectos sintetizados (flashcards) ──────────────────────────────────
// Se generan con Web Audio: no necesitan archivos y no se pisan con los mp3.

let ctx: AudioContext | null = null
function audioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!C) return null
  try {
    ctx ??= new C()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  const c = audioCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  g.gain.setValueAtTime(0.0001, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.02)
}

export type Fx = 'flip' | 'ok' | 'half'

/** Efecto corto: giro de tarjeta, acierto (arpegio) o "a medias". */
export function playFx(fx: Fx) {
  if (!preferences.sounds) return
  try {
    if (fx === 'flip') {
      const c = audioCtx()
      if (!c) return
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(320, c.currentTime)
      o.frequency.exponentialRampToValueAtTime(900, c.currentTime + 0.09)
      g.gain.setValueAtTime(0.0001, c.currentTime)
      g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.12)
      o.connect(g).connect(c.destination)
      o.start()
      o.stop(c.currentTime + 0.14)
    } else if (fx === 'ok') {
      tone(659.25, 0, 0.16)
      tone(783.99, 0.09, 0.16)
      tone(1046.5, 0.18, 0.3)
    } else {
      tone(523.25, 0, 0.18, 'triangle', 0.1)
      tone(493.88, 0.12, 0.25, 'triangle', 0.1)
    }
  } catch {
    // sin audio
  }
}

/** Lee un texto en voz alta (español). Sirve para repasar flashcards "de oído", como en un oral. */
export function speak(text: string) {
  if (!preferences.speech || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const clean = text.replace(/\*\*|`|_/g, '').replace(/\s+/g, ' ').trim()
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(clean)
    u.lang = 'es-AR'
    const voices = window.speechSynthesis.getVoices()
    const v = voices.find((x) => x.lang === 'es-AR') ?? voices.find((x) => x.lang.startsWith('es'))
    if (v) u.voice = v
    u.rate = 1.02
    window.speechSynthesis.speak(u)
  } catch {
    // sin síntesis de voz
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}
