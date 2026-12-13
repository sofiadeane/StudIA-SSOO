import { describe, expect, it } from 'vitest'
import type { Concept, Exercise, Module } from '../course/model'
import { conceptMastery, moduleProgress, rubricScore, streak } from './mastery'
import { allExercises, modules } from '../course'
import { emptyLearning, learningReducer, mergeLearning, normalizeLearning, scoreAuto, type ExerciseOutcome } from './state'

const outcome = (id: string, score: number, extra: Partial<ExerciseOutcome> = {}): ExerciseOutcome => ({
  id,
  score,
  solved: score > 0,
  firstTry: score === 1,
  hint: false,
  revealed: score === 0,
  wrongAttempts: 0,
  attempts: 1,
  ...extra,
})

const concept: Concept = { id: 'c1', name: 'C1', definition: 'd', moduleId: 'm' }
const ex = (id: string, extra: Partial<Exercise> = {}): Exercise =>
  ({ id, kind: 'truefalse', mode: 'reconocimiento', difficulty: 1, conceptIds: ['c1'], prompt: 'p', hint: 'h', explanation: 'e', answer: true, ...extra }) as Exercise

describe('reducer de aprendizaje', () => {
  it('ver una lección no la marca como estudiada', () => {
    const s = learningReducer(emptyLearning(), { type: 'lesson/seen', id: 'l1' })
    expect(s.lessonsSeen.l1).toBeDefined()
    expect(s.lessonsDone.l1).toBeUndefined()
  })

  it('cerrar un ejercicio acumula historial y actividad diaria', () => {
    let s = emptyLearning()
    const at = new Date(2026, 10, 19, 10)
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('e1', 0.55, { wrongAttempts: 1, attempts: 2 }), at })
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('e1', 1), at })
    expect(s.exercises.e1.history).toEqual([0.55, 1])
    expect(s.exercises.e1.totalWrong).toBe(1)
    expect(s.exercises.e1.attempts).toBe(3)
    expect(s.activity['2026-11-19']).toBe(2)
  })

  it('el historial guarda como máximo 5 resultados', () => {
    let s = emptyLearning()
    for (let i = 0; i < 8; i++) s = learningReducer(s, { type: 'exercise/close', outcome: outcome('e', i / 10) })
    expect(s.exercises.e.history).toHaveLength(5)
  })

  it('simulacro: empezar, responder, corregir y cerrar', () => {
    let s = learningReducer(emptyLearning(), { type: 'exam/start', id: 'x' })
    s = learningReducer(s, { type: 'exam/answer', id: 'x', itemId: 'q1', text: 'hola' })
    s = learningReducer(s, { type: 'exam/to-grading', id: 'x' })
    s = learningReducer(s, { type: 'exam/met', id: 'x', itemId: 'q1', met: [0] })
    expect(s.examSessions.x.phase).toBe('grading')
    s = learningReducer(s, { type: 'exam/finish', id: 'x', result: { at: '', scores: { q1: 0.5 }, total: 0.5, minutesUsed: 10 } })
    expect(s.examSessions.x).toBeUndefined()
    expect(s.exams.x).toHaveLength(1)
  })

  it('normaliza datos corruptos o de otra versión', () => {
    expect(normalizeLearning(null)).toEqual(emptyLearning())
    expect(normalizeLearning({ version: 1, cards: {} })).toEqual(emptyLearning())
    expect(normalizeLearning({ version: 2, lessonsSeen: { a: 'x' } }).lessonsSeen).toEqual({ a: 'x' })
  })
})

describe('puntajes y dominio', () => {
  it('scoreAuto penaliza pistas, intentos y solución vista', () => {
    expect(scoreAuto({ solved: true, revealed: false, hint: false, wrongAttempts: 0 })).toBe(1)
    expect(scoreAuto({ solved: true, revealed: false, hint: true, wrongAttempts: 0 })).toBeLessThan(1)
    expect(scoreAuto({ solved: true, revealed: false, hint: false, wrongAttempts: 1 })).toBeLessThan(0.7)
    expect(scoreAuto({ solved: false, revealed: true, hint: false, wrongAttempts: 2 })).toBe(0)
  })

  it('sin ejercicios no hay dominio, aunque se hayan visto lecciones', () => {
    const s = learningReducer(emptyLearning(), { type: 'lesson/done', id: 'l1' })
    expect(conceptMastery(concept, [ex('a')], s).status).toBe('sin-evidencia')
  })

  it('dos aciertos al primer intento → demostrado', () => {
    let s = emptyLearning()
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('a', 1) })
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('b', 1) })
    expect(conceptMastery(concept, [ex('a'), ex('b')], s).status).toBe('demostrado')
  })

  it('un solo acierto de reconocimiento no alcanza para demostrar', () => {
    const s = learningReducer(emptyLearning(), { type: 'exercise/close', outcome: outcome('a', 1) })
    expect(conceptMastery(concept, [ex('a')], s).status).toBe('en-progreso')
  })

  it('errores repetidos → refuerzo y señal', () => {
    let s = emptyLearning()
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('a', 0) })
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('a', 0) })
    const m = conceptMastery(concept, [ex('a')], s)
    expect(m.status).toBe('refuerzo')
    expect(m.flags).toContain('errores-repetidos')
  })

  it('reconoce pero no aplica → señal de transferencia', () => {
    let s = emptyLearning()
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('a', 1) })
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('b', 0.3) })
    const m = conceptMastery(concept, [ex('a'), ex('b', { mode: 'aplicacion' })], s)
    expect(m.flags).toContain('transferencia')
  })

  it('etapas del módulo', () => {
    const mod = {
      id: 'm',
      lessons: [{ id: 'l1' }],
      exercises: [ex('a'), ex('b')],
      keyConcepts: [concept],
    } as unknown as Module
    let s = emptyLearning()
    expect(moduleProgress(mod, s, mod.exercises).stage).toBe('pendiente')
    s = learningReducer(s, { type: 'lesson/seen', id: 'l1' })
    expect(moduleProgress(mod, s, mod.exercises).stage).toBe('visto')
    s = learningReducer(s, { type: 'lesson/done', id: 'l1' })
    expect(moduleProgress(mod, s, mod.exercises).stage).toBe('estudiado')
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('a', 1) })
    expect(moduleProgress(mod, s, mod.exercises).stage).toBe('practicado')
    s = learningReducer(s, { type: 'exercise/close', outcome: outcome('b', 1) })
    expect(moduleProgress(mod, s, mod.exercises).stage).toBe('demostrado')
  })

  it('rúbrica ponderada y racha', () => {
    expect(rubricScore([{ weight: 2 }, { weight: 1 }, { weight: 1 }], [0, 2])).toBe(0.75)
    const today = new Date(2026, 10, 19)
    expect(streak({ '2026-11-19': 3, '2026-11-18': 1, '2026-11-16': 2 }, today)).toBe(2)
    expect(streak({ '2026-11-18': 1, '2026-11-17': 1 }, today)).toBe(2)
  })
})

describe('fusión de estados (servidor + navegador)', () => {
  it('no pierde lecciones, ejercicios ni simulacros de ninguno de los dos lados', async () => {
    const { mergeLearning } = await import('./state')
    let a = learningReducer(emptyLearning(), { type: 'lesson/done', id: 'l1', at: new Date('2026-11-19T10:00:00Z') })
    a = learningReducer(a, { type: 'exercise/close', outcome: outcome('e1', 0.3), at: new Date('2026-11-19T10:00:00Z') })
    let b = learningReducer(emptyLearning(), { type: 'lesson/done', id: 'l2' })
    b = learningReducer(b, { type: 'exercise/close', outcome: outcome('e1', 1), at: new Date('2026-11-20T10:00:00Z') })
    b = learningReducer(b, { type: 'exam/finish', id: 'x', result: { at: '2026-11-20', scores: {}, total: 0.7, minutesUsed: 5 } })
    const m = mergeLearning(a, b)
    expect(Object.keys(m.lessonsDone).sort()).toEqual(['l1', 'l2'])
    expect(m.exercises.e1.lastScore).toBe(1)
    expect(m.exams.x).toHaveLength(1)
    expect(mergeLearning(m, m).exams.x).toHaveLength(1)
    expect(mergeLearning(emptyLearning(), a).lessonsDone.l1).toBeDefined()
  })
})

describe('módulo completado a mano', () => {
  const m = modules[0]
  it('marca y desmarca; el módulo pasa a 100%', () => {
    let st = learningReducer(emptyLearning(), { type: 'module/complete', id: m.id, done: true })
    let mp = moduleProgress(m, st, allExercises())
    expect(mp.manual).toBe(true)
    expect(mp.mastery).toBe(1)
    expect(mp.completion).toBe(1)
    expect(mp.stage).toBe('demostrado')
    st = learningReducer(st, { type: 'module/complete', id: m.id, done: false })
    mp = moduleProgress(m, st, allExercises())
    expect(mp.manual).toBe(false)
    expect(mp.completion).toBe(0)
  })
  it('al fusionar gana el cambio más reciente', () => {
    const a = learningReducer(emptyLearning(), { type: 'module/complete', id: m.id, done: true, at: new Date('2026-01-01') })
    const b = learningReducer(a, { type: 'module/complete', id: m.id, done: false, at: new Date('2026-01-02') })
    expect(mergeLearning(a, b).modules[m.id].completedAt).toBeUndefined()
    expect(mergeLearning(b, a).modules[m.id].completedAt).toBeUndefined()
  })
})
