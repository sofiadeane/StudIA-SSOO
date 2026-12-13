/**
 * Registro único del curso. La UI importa de acá, nunca de archivos sueltos.
 *
 * Cada carpeta se descubre sola: para sumar un módulo alcanza con crear
 * `modules/mXX-algo.ts` que exporte un objeto Module (y lo mismo con exams/).
 */
import type { Concept, Exercise, Lesson, MockExam, Module, Tour } from './model'

type Mod = Record<string, unknown>
const isModule = (x: unknown): x is Module =>
  typeof x === 'object' && x !== null && Array.isArray((x as Module).lessons) && typeof (x as Module).code === 'string'
const isExam = (x: unknown): x is MockExam =>
  typeof x === 'object' && x !== null && Array.isArray((x as MockExam).items) && typeof (x as MockExam).caseTitle === 'string'

const pick = <T>(mods: Record<string, Mod>, is: (x: unknown) => x is T): T[] =>
  Object.keys(mods)
    .sort()
    .flatMap((k) => Object.values(mods[k]))
    .filter(is)

export const modules: Module[] = pick(import.meta.glob<Mod>(['./modules/*.ts', '!./modules/*.test.ts'], { eager: true }), isModule).sort(
  (a, b) => a.order - b.order,
)
export const exams: MockExam[] = pick(import.meta.glob<Mod>('./exams/*.ts', { eager: true }), isExam)

const isTour = (x: unknown): x is Tour =>
  typeof x === 'object' && x !== null && Array.isArray((x as Tour).steps) && typeof (x as Tour).goal === 'string'
export const tours: Tour[] = pick(import.meta.glob<Mod>('./tours/*.ts', { eager: true }), (x): x is Tour[] =>
  Array.isArray(x) && x.every(isTour),
).flat()
export const getTour = (id: string) => tours.find((t) => t.id === id)

// ─── Índices ────────────────────────────────────────────────────────────

const moduleMap = new Map(modules.map((m) => [m.id, m]))
const lessonIndex = new Map<string, { lesson: Lesson; module: Module; index: number }>()
const exerciseIndex = new Map<string, { exercise: Exercise; module?: Module; exam?: MockExam }>()
const conceptIndex = new Map<string, Concept>()

for (const m of modules) {
  m.lessons.forEach((lesson, index) => lessonIndex.set(lesson.id, { lesson, module: m, index }))
  for (const e of m.exercises) exerciseIndex.set(e.id, { exercise: e, module: m })
  for (const c of m.keyConcepts) conceptIndex.set(c.id, c)
}
for (const x of exams) for (const e of x.exercises) exerciseIndex.set(e.id, { exercise: e, exam: x })

export const getModule = (id: string) => moduleMap.get(id)
export const getLesson = (id: string) => lessonIndex.get(id)
export const getExercise = (id: string) => exerciseIndex.get(id)?.exercise
export const exerciseHome = (id: string) => exerciseIndex.get(id)
export const getConcept = (id: string) => conceptIndex.get(id)
export const getExam = (id: string) => exams.find((x) => x.id === id)
export const allConcepts = () => [...conceptIndex.values()]
export const allExercises = () => [...exerciseIndex.values()].map((x) => x.exercise)
export const allLessons = () => [...lessonIndex.values()]

/** Ejercicios que evalúan un concepto (en cualquier módulo o simulacro). */
export function exercisesFor(conceptId: string): Exercise[] {
  return allExercises().filter((e) => e.conceptIds.includes(conceptId))
}

/** Ejercicios usados en los bloques de una lección. */
export function lessonExerciseIds(lesson: Lesson): string[] {
  return lesson.blocks.flatMap((b) => (b.type === 'exercise' ? b.ids : b.type === 'case' ? b.exerciseIds : []))
}

export const totalMinutes = () => modules.reduce((acc, m) => acc + m.minutes, 0)
