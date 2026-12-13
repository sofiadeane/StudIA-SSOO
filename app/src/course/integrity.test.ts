/**
 * Integridad del contenido del curso. Falla si:
 * - hay ids duplicados (módulos, lecciones, ejercicios, conceptos);
 * - una lección, diagnóstico, simulacro o plan referencia algo que no existe;
 * - un ejercicio está mal formado (respuestas fuera de rango, pocos ítems…);
 * - un diagrama apunta a nodos/actores inexistentes;
 * - una referencia al TP apunta a un archivo, rango de líneas o símbolo que no existe.
 */
import { describe, expect, it } from 'vitest'
import snapshot from './generated/tp-snapshot.json'
import { allConcepts, allExercises, exams, getConcept, getExam, getExercise, getLesson, getModule, lessonExerciseIds, modules, tours } from '.'
import { coverage } from './coverage'
import type { Block, TpRef } from './model'
import { plans } from './plan'
import { preferences } from './preferences'

const files = new Map((snapshot as { files: { path: string; content: string }[] }).files.map((f) => [f.path, f.content]))

function checkTpRef(ref: TpRef, where: string): string[] {
  const content = files.get(ref.file)
  if (content === undefined) return [`${where}: el archivo del TP no existe en el snapshot: ${ref.file}`]
  const lines = content.split('\n')
  const errs: string[] = []
  if (ref.lines) {
    const [a, b] = ref.lines
    if (a < 1 || b < a || b > lines.length) errs.push(`${where}: rango ${a}-${b} fuera de ${ref.file} (${lines.length} líneas)`)
    else if (ref.symbol && !lines.slice(a - 1, b).join('\n').includes(ref.symbol))
      errs.push(`${where}: el símbolo "${ref.symbol}" no está en ${ref.file}:${a}-${b}`)
  } else if (ref.symbol && !content.includes(ref.symbol)) errs.push(`${where}: el símbolo "${ref.symbol}" no está en ${ref.file}`)
  return errs
}

function blockErrors(b: Block, where: string): string[] {
  const errs: string[] = []
  const exIds = b.type === 'exercise' ? b.ids : b.type === 'case' ? b.exerciseIds : []
  for (const id of exIds) if (!getExercise(id)) errs.push(`${where}: ejercicio inexistente ${id}`)
  if (b.type === 'tp') errs.push(...checkTpRef(b.ref, where))
  if (b.type === 'map') {
    const ids = new Set(b.nodes.map((n) => n.id))
    for (const e of b.edges) if (!ids.has(e.from) || !ids.has(e.to)) errs.push(`${where}: arista de mapa a nodo inexistente ${e.from}→${e.to}`)
    const cells = new Set<string>()
    for (const n of b.nodes) {
      const k = `${n.col},${n.row}`
      if (cells.has(k)) errs.push(`${where}: dos nodos en la misma celda ${k}`)
      cells.add(k)
    }
  }
  if (b.type === 'sequence') {
    const ids = new Set(b.actors.map((a) => a.id))
    for (const m of b.messages) if (!ids.has(m.from) || !ids.has(m.to)) errs.push(`${where}: mensaje con actor inexistente ${m.from}→${m.to}`)
  }
  if (b.type === 'flow') {
    const ids = new Set(b.nodes.map((n) => n.id))
    for (const st of b.simulation?.steps ?? []) if (!ids.has(st.nodeId)) errs.push(`${where}: simulación a nodo inexistente ${st.nodeId}`)
    if (b.edges && b.edges.length > b.nodes.length - 1) errs.push(`${where}: más etiquetas de flecha que flechas`)
  }
  if (b.type === 'table') for (const r of b.rows) if (r.length !== b.columns.length) errs.push(`${where}: fila de tabla con ${r.length} celdas (esperadas ${b.columns.length})`)
  if (b.type === 'code' && b.notes) {
    const n = b.code.split('\n').length
    for (const note of b.notes) if (note.lines[0] < 1 || note.lines[1] > n || note.lines[1] < note.lines[0]) errs.push(`${where}: nota de código fuera de rango ${note.lines}`)
  }
  return errs
}

describe('integridad del curso', () => {
  it('hay módulos cargados', () => {
    expect(modules.length).toBeGreaterThan(0)
  })

  it('ids únicos', () => {
    const dup = <T,>(xs: T[]) => xs.filter((x, i) => xs.indexOf(x) !== i)
    expect(dup(modules.map((m) => m.id))).toEqual([])
    expect(dup(modules.map((m) => m.order))).toEqual([])
    expect(dup(modules.flatMap((m) => m.lessons.map((l) => l.id)))).toEqual([])
    expect(dup([...modules.flatMap((m) => m.exercises.map((e) => e.id)), ...exams.flatMap((x) => x.exercises.map((e) => e.id))])).toEqual([])
    expect(dup(modules.flatMap((m) => m.keyConcepts.map((c) => c.id)))).toEqual([])
    expect(dup(exams.map((x) => x.id))).toEqual([])
  })

  it('conceptos referenciados existen', () => {
    const errs: string[] = []
    for (const c of allConcepts()) {
      if (!getModule(c.moduleId)) errs.push(`concepto ${c.id}: módulo ${c.moduleId} inexistente`)
      for (const p of c.prereqs ?? []) if (!getConcept(p)) errs.push(`concepto ${c.id}: prerrequisito ${p} inexistente`)
    }
    for (const e of allExercises()) for (const id of e.conceptIds) if (!getConcept(id)) errs.push(`ejercicio ${e.id}: concepto ${id} inexistente`)
    for (const m of modules) {
      for (const c of m.keyConcepts) if (c.moduleId !== m.id) errs.push(`concepto ${c.id} declarado en ${m.id} con moduleId ${c.moduleId}`)
      for (const l of m.lessons) for (const id of l.conceptIds) if (!getConcept(id)) errs.push(`lección ${l.id}: concepto ${id} inexistente`)
      for (const id of m.prereqModules) if (!getModule(id)) errs.push(`módulo ${m.id}: prerrequisito ${id} inexistente`)
    }
    expect(errs).toEqual([])
  })

  it('cada concepto clave se evalúa con al menos un ejercicio', () => {
    const used = new Set(allExercises().flatMap((e) => e.conceptIds))
    expect(allConcepts().filter((c) => !used.has(c.id)).map((c) => c.id)).toEqual([])
  })

  it('bloques, diagramas y referencias al TP son válidos', () => {
    const errs: string[] = []
    for (const m of modules) {
      errs.push(...blockErrors(m.map, `${m.id}.map`))
      for (const l of m.lessons) l.blocks.forEach((b, i) => errs.push(...blockErrors(b, `${l.id}[${i}]`)))
      for (const id of m.diagnostic) if (!m.exercises.some((e) => e.id === id)) errs.push(`${m.id}: diagnóstico ${id} no está en los ejercicios del módulo`)
      if (m.diagnostic.length < 3) errs.push(`${m.id}: diagnóstico con menos de 3 ejercicios`)
      for (const l of m.lessons) if (lessonExerciseIds(l).length === 0) errs.push(`${l.id}: lección sin ejercicios`)
    }
    for (const t of tours) {
      t.steps.forEach((st, i) => errs.push(...checkTpRef(st.ref, `tour ${t.id} paso ${i + 1}`)))
      for (const id of t.conceptIds) if (!getConcept(id)) errs.push(`tour ${t.id}: concepto ${id} inexistente`)
      for (const id of t.moduleIds ?? []) if (!getModule(id)) errs.push(`tour ${t.id}: módulo ${id} inexistente`)
    }
    expect(errs).toEqual([])
  })

  it('ejercicios bien formados', () => {
    const errs: string[] = []
    for (const e of allExercises()) {
      const w = `ejercicio ${e.id}`
      if (!e.prompt.trim() || !e.hint.trim() || !e.explanation.trim()) errs.push(`${w}: falta consigna, pista o explicación`)
      switch (e.kind) {
        case 'choice':
          if (e.options.length < 2) errs.push(`${w}: menos de 2 opciones`)
          if (e.answer.length === 0 || e.answer.some((i) => i < 0 || i >= e.options.length)) errs.push(`${w}: respuesta fuera de rango`)
          if (e.options.some((o) => !o.feedback?.trim())) errs.push(`${w}: opción sin feedback`)
          break
        case 'order':
          if (e.items.length < 3) errs.push(`${w}: menos de 3 ítems`)
          if (new Set(e.items).size !== e.items.length) errs.push(`${w}: ítems repetidos`)
          break
        case 'match':
          if (e.pairs.length < 3) errs.push(`${w}: menos de 3 pares`)
          if (new Set(e.pairs.map((p) => p.right)).size !== e.pairs.length) errs.push(`${w}: respuestas repetidas en la columna derecha`)
          break
        case 'classify':
          if (e.buckets.length < 2) errs.push(`${w}: menos de 2 categorías`)
          if (e.items.some((it) => it.bucket < 0 || it.bucket >= e.buckets.length)) errs.push(`${w}: categoría fuera de rango`)
          break
        case 'spot':
          if (!e.statements.some((x) => x.wrong)) errs.push(`${w}: no hay ninguna afirmación con problema`)
          break
        case 'flashcard':
          if (e.answer.trim().length < 3) errs.push(`${w}: dorso vacío`)
          if (e.prompt.toLowerCase().includes(e.answer.toLowerCase().slice(0, 40))) errs.push(`${w}: el frente contiene la respuesta`)
          break
        case 'written':
          if (e.criteria.length < 2) errs.push(`${w}: menos de 2 criterios`)
          if (e.model.trim().length < 150) errs.push(`${w}: respuesta modelo demasiado corta`)
          break
      }
    }
    expect(errs).toEqual([])
  })

  it('en los módulos solo hay los tipos de ejercicio permitidos en preferences.ts', () => {
    const allowed = new Set<string>(preferences.exerciseKinds)
    const errs = modules.flatMap((m) => m.exercises.filter((e) => !allowed.has(e.kind)).map((e) => `${e.id}: ${e.kind}`))
    expect(errs).toEqual([])
  })

  it('si preferences.requireReview, cada módulo arranca con un mini-repaso', () => {
    if (!preferences.requireReview) return
    const errs = modules.filter((m) => m.lessons[0]?.blocks.find((b) => b.type !== 'intuition')?.type !== 'review').map((m) => m.id)
    expect(errs).toEqual([])
  })

  it('simulacros válidos', () => {
    const errs: string[] = []
    for (const x of exams) {
      for (const it of x.items) if (!x.exercises.some((e) => e.id === it.exerciseId)) errs.push(`${x.id}: ítem ${it.exerciseId} inexistente`)
      const pts = x.items.reduce((a, i) => a + i.points, 0)
      if (pts <= 0) errs.push(`${x.id}: puntaje total 0`)
    }
    expect(errs).toEqual([])
  })

  it('planes y cobertura apuntan a contenido existente', () => {
    const errs: string[] = []
    const route = (to: string) => {
      const [path] = to.split('?')
      const parts = path.split('/').filter(Boolean)
      if (parts[0] === 'modulo') {
        if (!getModule(parts[1])) return false
        if (parts[2] && parts[2] !== 'diagnostico' && !getLesson(parts[2])) return false
        return true
      }
      if (parts[0] === 'simulacros') return !parts[1] || !!getExam(parts[1])
      return ['practica', 'progreso', 'plan', 'glosario', 'cobertura', 'tp', ''].includes(parts[0] ?? '')
    }
    for (const p of plans) for (const d of p.days) for (const b of d.blocks) for (const l of b.links ?? []) if (!route(l.to)) errs.push(`plan ${p.id}/${d.id}/${b.id}: link roto ${l.to}`)
    const blockIds = plans.flatMap((p) => p.days.flatMap((d) => d.blocks.map((b) => b.id)))
    if (new Set(blockIds).size !== blockIds.length) errs.push('ids de bloques de plan repetidos')
    for (const c of coverage) {
      if (!getModule(c.moduleId)) errs.push(`cobertura "${c.topic}": módulo ${c.moduleId} inexistente`)
      for (const id of c.lessonIds) if (!getLesson(id)) errs.push(`cobertura "${c.topic}": lección ${id} inexistente`)
    }
    expect(errs).toEqual([])
  })
})
