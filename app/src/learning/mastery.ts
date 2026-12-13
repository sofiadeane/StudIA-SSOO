/**
 * Dominio y diagnóstico de dificultades. Funciones puras sobre
 * (contenido del curso, estado de aprendizaje).
 *
 * Regla central: el dominio se calcula SOLO con resultados de actividades
 * (ejercicios, diagnóstico, simulacros). Ver o terminar lecciones suma a
 * "visto/estudiado" pero nunca a "demostrado".
 */
import type { Concept, Exercise, Module } from '../course/model'
import type { LearningState } from './state'

export type ConceptStatus = 'sin-evidencia' | 'refuerzo' | 'en-progreso' | 'demostrado'

export interface ConceptMastery {
  concept: Concept
  status: ConceptStatus
  /** 0..1 — promedio ponderado de evidencia. */
  score: number
  /** Cantidad de ejercicios con resultado. */
  evidence: number
  /** Señales de dificultad (sección 13 del master prompt). */
  flags: WeaknessFlag[]
}

export type WeaknessFlag =
  | 'errores-repetidos' // se equivoca repetidamente
  | 'muchas-pistas' // necesita muchas pistas
  | 'explicacion' // dificultad para explicar (escritas bajas)
  | 'teoria-codigo' // no logra relacionar teoría e implementación
  | 'transferencia' // resuelve reconocimiento pero falla en aplicación

export const FLAG_LABEL: Record<WeaknessFlag, string> = {
  'errores-repetidos': 'Errores repetidos',
  'muchas-pistas': 'Depende de pistas',
  explicacion: 'Cuesta explicarlo por escrito',
  'teoria-codigo': 'Cuesta conectar teoría y código',
  transferencia: 'Lo reconoce pero no lo aplica',
}

/** Peso de cada ejercicio como evidencia: escribir y aplicar pesan más. */
function weight(e: Exercise): number {
  if (e.kind === 'written') return 2
  if (e.mode === 'aplicacion' || e.mode === 'justificacion') return 1.5
  return 1
}

const DEMONSTRATED = 0.75
const REINFORCE = 0.5

export function conceptMastery(concept: Concept, exercises: Exercise[], s: LearningState): ConceptMastery {
  const mine = exercises.filter((e) => e.conceptIds.includes(concept.id))
  const done = mine.filter((e) => s.exercises[e.id])
  let wsum = 0
  let acc = 0
  let wrong = 0
  let hints = 0
  for (const e of done) {
    const r = s.exercises[e.id]
    const w = weight(e)
    wsum += w
    acc += w * r.lastScore
    wrong += r.history.filter((x) => x < 0.5).length
    hints += r.totalHints
  }
  const score = wsum ? acc / wsum : 0
  const flags: WeaknessFlag[] = []
  if (wrong >= 2) flags.push('errores-repetidos')
  if (done.length >= 2 && hints / done.length >= 0.6) flags.push('muchas-pistas')
  const avg = (xs: Exercise[]) => {
    const ys = xs.filter((e) => s.exercises[e.id])
    return ys.length ? ys.reduce((a, e) => a + s.exercises[e.id].lastScore, 0) / ys.length : null
  }
  const written = avg(done.filter((e) => e.kind === 'written'))
  if (written !== null && written < 0.6) flags.push('explicacion')
  const codeish = avg(done.filter((e) => e.mode === 'interpretacion' || !!e.code))
  if (codeish !== null && codeish < 0.5) flags.push('teoria-codigo')
  const recog = avg(done.filter((e) => e.mode === 'reconocimiento' || e.mode === 'recuperacion'))
  const applied = avg(done.filter((e) => e.mode === 'aplicacion' || e.mode === 'justificacion'))
  if (recog !== null && applied !== null && recog >= 0.7 && applied < 0.5) flags.push('transferencia')

  let status: ConceptStatus = 'sin-evidencia'
  if (done.length > 0) {
    if (score >= DEMONSTRATED && (wsum >= 2 || done.length >= 2)) status = 'demostrado'
    else if (score < REINFORCE || flags.includes('errores-repetidos')) status = 'refuerzo'
    else status = 'en-progreso'
  }
  return { concept, status, score, evidence: done.length, flags }
}

export interface ModuleProgress {
  module: Module
  lessonsSeen: number
  lessonsDone: number
  lessons: number
  exercisesDone: number
  exercises: number
  concepts: ConceptMastery[]
  demonstrated: number
  reinforce: number
  /** 0..1 — dominio demostrado promedio (conceptos sin evidencia cuentan 0). */
  mastery: number
  /** Etapa más alta alcanzada. */
  stage: 'pendiente' | 'visto' | 'estudiado' | 'practicado' | 'demostrado'
  diagnostic?: number
  /** Marcado a mano como 100% completado. */
  manual: boolean
  /** 0..1 — fracción de lecciones estudiadas (1 si se marcó a mano). */
  completion: number
}

export function moduleProgress(m: Module, s: LearningState, allEx: Exercise[]): ModuleProgress {
  const lessons = m.lessons.length
  const lessonsSeen = m.lessons.filter((l) => s.lessonsSeen[l.id]).length
  const manual = !!s.modules[m.id]?.completedAt
  const lessonsDone = manual ? lessons : m.lessons.filter((l) => s.lessonsDone[l.id]).length
  const exercisesDone = m.exercises.filter((e) => s.exercises[e.id]).length
  const concepts = m.keyConcepts.map((c) => {
    const cm = conceptMastery(c, allEx, s)
    // Completado a mano: cuenta como dominio pleno, sin señales de refuerzo.
    return manual ? { ...cm, status: 'demostrado' as const, score: 1, evidence: Math.max(cm.evidence, 1), flags: [] } : cm
  })
  const demonstrated = concepts.filter((c) => c.status === 'demostrado').length
  const reinforce = concepts.filter((c) => c.status === 'refuerzo').length
  const mastery = manual ? 1 : concepts.length ? concepts.reduce((a, c) => a + (c.evidence ? c.score : 0), 0) / concepts.length : 0
  let stage: ModuleProgress['stage'] = 'pendiente'
  if (lessonsSeen > 0) stage = 'visto'
  if (lessons > 0 && lessonsDone === lessons) stage = 'estudiado'
  if (m.exercises.length && exercisesDone / m.exercises.length >= 0.5) stage = 'practicado'
  if (concepts.length && demonstrated / concepts.length >= 0.8) stage = 'demostrado'
  if (manual) stage = 'demostrado'
  return {
    module: m,
    lessonsSeen,
    lessonsDone,
    lessons,
    exercisesDone,
    exercises: m.exercises.length,
    concepts,
    demonstrated,
    reinforce,
    mastery,
    stage,
    diagnostic: s.modules[m.id]?.diagnostic,
    manual,
    completion: lessons ? lessonsDone / lessons : manual ? 1 : 0,
  }
}

export interface CourseProgress {
  modules: ModuleProgress[]
  /** Los cuatro niveles del master prompt, como fracciones 0..1. */
  viewed: number
  studied: number
  practiced: number
  demonstrated: number
  weak: ConceptMastery[]
  pendingConcepts: ConceptMastery[]
  todayCount: number
  streak: number
}

export function courseProgress(mods: Module[], s: LearningState, allEx: Exercise[], today = new Date()): CourseProgress {
  const ms = mods.map((m) => moduleProgress(m, s, allEx))
  const lessons = ms.reduce((a, m) => a + m.lessons, 0) || 1
  const exercises = ms.reduce((a, m) => a + m.exercises, 0) || 1
  const concepts = ms.flatMap((m) => m.concepts)
  const key = today.toISOString().slice(0, 10)
  return {
    modules: ms,
    viewed: ms.reduce((a, m) => a + m.lessonsSeen, 0) / lessons,
    studied: ms.reduce((a, m) => a + m.lessonsDone, 0) / lessons,
    practiced: ms.reduce((a, m) => a + m.exercisesDone, 0) / exercises,
    demonstrated: concepts.length ? concepts.filter((c) => c.status === 'demostrado').length / concepts.length : 0,
    weak: concepts.filter((c) => c.status === 'refuerzo' || c.flags.length > 0).sort((a, b) => a.score - b.score),
    pendingConcepts: concepts.filter((c) => c.status === 'sin-evidencia'),
    todayCount: s.activity[localKey(today)] ?? s.activity[key] ?? 0,
    streak: streak(s.activity, today),
  }
}

function localKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Días consecutivos (hasta hoy o ayer) con al menos un ejercicio. */
export function streak(activity: Record<string, number>, today = new Date()): number {
  let n = 0
  const d = new Date(today)
  if (!activity[localKey(d)]) d.setDate(d.getDate() - 1)
  while (activity[localKey(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

/**
 * Conceptos prerrequisito débiles de un módulo: si un concepto previo está
 * en refuerzo, conviene repasarlo antes de seguir.
 */
export function weakPrereqs(m: Module, conceptsById: (id: string) => Concept | undefined, s: LearningState, allEx: Exercise[]) {
  const ids = new Set(m.keyConcepts.flatMap((c) => c.prereqs ?? []))
  return [...ids]
    .map(conceptsById)
    .filter((c): c is Concept => !!c && c.moduleId !== m.id)
    .map((c) => conceptMastery(c, allEx, s))
    .filter((c) => c.status === 'refuerzo')
}

/** Puntaje de una respuesta escrita según criterios marcados. */
export function rubricScore(criteria: { weight: number }[], met: number[]): number {
  const total = criteria.reduce((a, c) => a + c.weight, 0) || 1
  return met.reduce((a, i) => a + (criteria[i]?.weight ?? 0), 0) / total
}
