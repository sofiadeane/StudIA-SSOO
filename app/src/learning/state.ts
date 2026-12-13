/**
 * Estado de aprendizaje + reducer puro.
 *
 * Solo se persisten ids, contadores y fechas: nunca contenido. Así el curso
 * puede corregirse sin migrar datos.
 *
 * Se distinguen cuatro niveles de evidencia, de menor a mayor:
 *   1. visto        — abrió la lección
 *   2. estudiado    — la recorrió completa y la marcó como terminada
 *   3. practicado   — resolvió ejercicios de sus conceptos
 *   4. demostrado   — buenos resultados en ejercicios / diagnóstico / simulacro
 * Completar una pantalla nunca alcanza para "demostrado".
 */

import type { TutorLevel } from './pedagogy'

export interface ExerciseRecord {
  /** Intentos de respuesta (cada "Comprobar"). */
  attempts: number
  /** Veces que se resolvió. */
  solved: number
  /** ¿Lo resolvió al primer intento la última vez? */
  lastFirstTry: boolean
  /** Pidió la pista en el último intento. */
  lastHint: boolean
  /** Nivel máximo de ayuda utilizado en el último intento. */
  lastHelpLevel?: TutorLevel
  /** Historial corto de niveles de ayuda, de menor a mayor. */
  helpHistory?: TutorLevel[]
  /** Pidió ver la solución sin resolverlo. */
  lastRevealed: boolean
  /** Puntaje 0..1 del último intento cerrado (base del dominio). */
  lastScore: number
  /** Historial corto de puntajes (máx. 5) para detectar errores repetidos. */
  history: number[]
  totalHints: number
  totalWrong: number
  lastAt: string
}

export interface WrittenDraft {
  text: string
  /** Índices de criterios que la estudiante marcó como cubiertos. */
  met?: number[]
  at: string
}

export interface ModuleRecord {
  /** La estudiante eligió intentar saltearlo (no implica dominio). */
  skipAttempt?: string
  /** Resultado del último diagnóstico 0..1. */
  diagnostic?: number
  diagnosticAt?: string
  /** Marcado a mano como 100% completado (fecha). */
  completedAt?: string
  /** Última modificación del registro (para fusionar servidor ↔ navegador). */
  updatedAt?: string
}

export interface ExamResult {
  at: string
  /** Puntaje por ítem 0..1 (exerciseId → score). */
  scores: Record<string, number>
  /** Puntaje total ponderado 0..1. */
  total: number
  minutesUsed: number
}

export interface ExamSession {
  startedAt: string
  answers: Record<string, string>
  /** 'writing' → respondiendo · 'grading' → autocorrigiendo con rúbrica. */
  phase: 'writing' | 'grading'
  met: Record<string, number[]>
}

export interface LearningState {
  version: 2
  lessonsSeen: Record<string, string>
  lessonsDone: Record<string, string>
  exercises: Record<string, ExerciseRecord>
  written: Record<string, WrittenDraft>
  modules: Record<string, ModuleRecord>
  exams: Record<string, ExamResult[]>
  examSessions: Record<string, ExamSession>
  /** Bloques de plan tildados: planBlockId → fecha. */
  planDone: Record<string, string>
  /** Actividad por día (YYYY-MM-DD): ejercicios cerrados. */
  activity: Record<string, number>
  dailyGoal: number
  /** Última ubicación, para "retomar donde lo dejé". */
  last?: { to: string; label: string; at: string }
}

export const emptyLearning = (): LearningState => ({
  version: 2,
  lessonsSeen: {},
  lessonsDone: {},
  exercises: {},
  written: {},
  modules: {},
  exams: {},
  examSessions: {},
  planDone: {},
  activity: {},
  dailyGoal: 15,
})

/** Resultado de cerrar un ejercicio autocorregible o escrito. */
export interface ExerciseOutcome {
  id: string
  /** 0..1 */
  score: number
  solved: boolean
  firstTry: boolean
  hint: boolean
  revealed: boolean
  wrongAttempts: number
  attempts: number
  helpLevel?: TutorLevel
}

export type LearningAction =
  | { type: 'lesson/seen'; id: string; at?: Date }
  | { type: 'lesson/done'; id: string; at?: Date }
  | { type: 'lesson/undo'; id: string }
  | { type: 'exercise/close'; outcome: ExerciseOutcome; at?: Date }
  | { type: 'written/draft'; id: string; text: string; met?: number[]; at?: Date }
  | { type: 'module/skip-attempt'; id: string; at?: Date }
  | { type: 'module/diagnostic'; id: string; score: number; at?: Date }
  | { type: 'module/complete'; id: string; done: boolean; at?: Date }
  | { type: 'exam/start'; id: string; at?: Date }
  | { type: 'exam/answer'; id: string; itemId: string; text: string }
  | { type: 'exam/to-grading'; id: string }
  | { type: 'exam/met'; id: string; itemId: string; met: number[] }
  | { type: 'exam/finish'; id: string; result: ExamResult }
  | { type: 'exam/discard'; id: string }
  | { type: 'plan/toggle'; id: string; at?: Date }
  | { type: 'goal/set'; value: number }
  | { type: 'nav/last'; to: string; label: string; at?: Date }
  | { type: 'reset' }
  | { type: 'hydrate'; state: LearningState }

export const dayKey = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function learningReducer(state: LearningState, action: LearningAction): LearningState {
  const now = () => ('at' in action && action.at ? action.at : new Date())
  switch (action.type) {
    case 'lesson/seen':
      if (state.lessonsSeen[action.id]) return state
      return { ...state, lessonsSeen: { ...state.lessonsSeen, [action.id]: now().toISOString() } }
    case 'lesson/done':
      return {
        ...state,
        lessonsSeen: { ...state.lessonsSeen, [action.id]: state.lessonsSeen[action.id] ?? now().toISOString() },
        lessonsDone: { ...state.lessonsDone, [action.id]: now().toISOString() },
      }
    case 'lesson/undo': {
      const lessonsDone = { ...state.lessonsDone }
      delete lessonsDone[action.id]
      return { ...state, lessonsDone }
    }
    case 'exercise/close': {
      const o = action.outcome
      const prev = state.exercises[o.id]
      const at = now()
      const rec: ExerciseRecord = {
        attempts: (prev?.attempts ?? 0) + o.attempts,
        solved: (prev?.solved ?? 0) + (o.solved ? 1 : 0),
        lastFirstTry: o.firstTry,
        lastHint: o.hint,
        lastHelpLevel: o.helpLevel ?? (o.revealed ? 'original_solution' : o.hint ? 'procedural_hint' : 'none'),
        helpHistory: [...(prev?.helpHistory ?? []), o.helpLevel ?? (o.revealed ? 'original_solution' : o.hint ? 'procedural_hint' : 'none')].slice(-5),
        lastRevealed: o.revealed,
        lastScore: o.score,
        history: [...(prev?.history ?? []), o.score].slice(-5),
        totalHints: (prev?.totalHints ?? 0) + (o.hint ? 1 : 0),
        totalWrong: (prev?.totalWrong ?? 0) + o.wrongAttempts,
        lastAt: at.toISOString(),
      }
      const k = dayKey(at)
      return {
        ...state,
        exercises: { ...state.exercises, [o.id]: rec },
        activity: { ...state.activity, [k]: (state.activity[k] ?? 0) + 1 },
      }
    }
    case 'written/draft':
      return {
        ...state,
        written: { ...state.written, [action.id]: { text: action.text, met: action.met, at: now().toISOString() } },
      }
    case 'module/skip-attempt':
      return {
        ...state,
        modules: { ...state.modules, [action.id]: { ...state.modules[action.id], skipAttempt: now().toISOString() } },
      }
    case 'module/diagnostic':
      return {
        ...state,
        modules: {
          ...state.modules,
          [action.id]: { ...state.modules[action.id], diagnostic: action.score, diagnosticAt: now().toISOString() },
        },
      }
    case 'module/complete': {
      const at = now().toISOString()
      const rec: ModuleRecord = { ...state.modules[action.id], updatedAt: at }
      if (action.done) rec.completedAt = at
      else delete rec.completedAt
      return { ...state, modules: { ...state.modules, [action.id]: rec } }
    }
    case 'exam/start':
      if (state.examSessions[action.id]) return state
      return {
        ...state,
        examSessions: {
          ...state.examSessions,
          [action.id]: { startedAt: now().toISOString(), answers: {}, phase: 'writing', met: {} },
        },
      }
    case 'exam/answer': {
      const s = state.examSessions[action.id]
      if (!s) return state
      return {
        ...state,
        examSessions: { ...state.examSessions, [action.id]: { ...s, answers: { ...s.answers, [action.itemId]: action.text } } },
      }
    }
    case 'exam/to-grading': {
      const s = state.examSessions[action.id]
      if (!s) return state
      return { ...state, examSessions: { ...state.examSessions, [action.id]: { ...s, phase: 'grading' } } }
    }
    case 'exam/met': {
      const s = state.examSessions[action.id]
      if (!s) return state
      return {
        ...state,
        examSessions: { ...state.examSessions, [action.id]: { ...s, met: { ...s.met, [action.itemId]: action.met } } },
      }
    }
    case 'exam/finish': {
      const examSessions = { ...state.examSessions }
      delete examSessions[action.id]
      return {
        ...state,
        examSessions,
        exams: { ...state.exams, [action.id]: [...(state.exams[action.id] ?? []), action.result] },
      }
    }
    case 'exam/discard': {
      const examSessions = { ...state.examSessions }
      delete examSessions[action.id]
      return { ...state, examSessions }
    }
    case 'plan/toggle': {
      const planDone = { ...state.planDone }
      if (planDone[action.id]) delete planDone[action.id]
      else planDone[action.id] = now().toISOString()
      return { ...state, planDone }
    }
    case 'goal/set':
      return { ...state, dailyGoal: Math.max(1, Math.min(200, Math.round(action.value))) }
    case 'nav/last':
      return { ...state, last: { to: action.to, label: action.label, at: now().toISOString() } }
    case 'reset':
      return emptyLearning()
    case 'hydrate':
      return action.state
  }
}

/** Normaliza lo leído del storage (claves faltantes, datos corruptos). */
export function normalizeLearning(raw: unknown): LearningState {
  const base = emptyLearning()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<LearningState>
  if (r.version !== 2) return base
  const obj = <T>(x: T | undefined, d: T): T => (x && typeof x === 'object' ? x : d)
  return {
    version: 2,
    lessonsSeen: obj(r.lessonsSeen, base.lessonsSeen),
    lessonsDone: obj(r.lessonsDone, base.lessonsDone),
    exercises: obj(r.exercises, base.exercises),
    written: obj(r.written, base.written),
    modules: obj(r.modules, base.modules),
    exams: obj(r.exams, base.exams),
    examSessions: obj(r.examSessions, base.examSessions),
    planDone: obj(r.planDone, base.planDone),
    activity: obj(r.activity, base.activity),
    dailyGoal: typeof r.dailyGoal === 'number' ? r.dailyGoal : base.dailyGoal,
    last: r.last,
  }
}

/**
 * Puntaje de un ejercicio autocorregible según cómo se resolvió.
 * Primer intento sin pista = 1 · con pista = 0.7 · segundo intento = 0.55 ·
 * con pista y segundo intento = 0.4 · más intentos = 0.3 · ver solución = 0.
 */
export function scoreAuto(o: { solved: boolean; revealed: boolean; hint: boolean; wrongAttempts: number }): number {
  if (!o.solved || o.revealed) return 0
  if (o.wrongAttempts === 0) return o.hint ? 0.7 : 1
  if (o.wrongAttempts === 1) return o.hint ? 0.4 : 0.55
  return 0.3
}

/** Momento de la última modificación de un registro de módulo. */
export const moduleStamp = (r: ModuleRecord) =>
  [r.updatedAt, r.diagnosticAt, r.skipAttempt, r.completedAt].filter((x): x is string => !!x).sort().at(-1)

/**
 * Fusiona dos estados (servidor + navegador) sin perder información:
 * unión de lecciones y bloques del plan, el registro más reciente de cada
 * ejercicio/borrador/módulo, simulacros sin duplicar y el máximo de actividad
 * por día. Sirve para que ningún dispositivo "pise" el progreso de otro.
 */
export function mergeLearning(a: LearningState, b: LearningState): LearningState {
  const earliest = (x: Record<string, string>, y: Record<string, string>) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y)) if (!out[k] || v < out[k]) out[k] = v
    return out
  }
  const latest = <T>(x: Record<string, T>, y: Record<string, T>, at: (t: T) => string | undefined) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y)) if (!out[k] || (at(v) ?? '') > (at(out[k]) ?? '')) out[k] = v
    return out
  }
  const exams: Record<string, ExamResult[]> = { ...a.exams }
  for (const [k, rs] of Object.entries(b.exams)) {
    const seen = new Set((exams[k] ?? []).map((r) => r.at))
    exams[k] = [...(exams[k] ?? []), ...rs.filter((r) => !seen.has(r.at))].sort((x, y) => x.at.localeCompare(y.at))
  }
  const activity = { ...a.activity }
  for (const [k, n] of Object.entries(b.activity)) activity[k] = Math.max(activity[k] ?? 0, n)
  const last = !a.last ? b.last : !b.last ? a.last : a.last.at >= b.last.at ? a.last : b.last
  return {
    version: 2,
    lessonsSeen: earliest(a.lessonsSeen, b.lessonsSeen),
    lessonsDone: earliest(a.lessonsDone, b.lessonsDone),
    exercises: latest(a.exercises, b.exercises, (r) => r.lastAt),
    written: latest(a.written, b.written, (r) => r.at),
    modules: latest(a.modules, b.modules, moduleStamp),
    exams,
    examSessions: latest(a.examSessions, b.examSessions, (r) => r.startedAt),
    planDone: earliest(a.planDone, b.planDone),
    activity,
    dailyGoal: a.dailyGoal,
    last,
  }
}
