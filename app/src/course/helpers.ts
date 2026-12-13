/**
 * Atajos para cargar contenido sin repetir campos.
 * - fc(): flashcard (frente concreto → dorso con la respuesta de examen).
 * - oral(): pregunta a desarrollar (escrita u oral) con rúbrica y respuesta modelo.
 *
 * Reglas para flashcards (ver PROTOCOLOS.md):
 * - El frente pide algo concreto con una sola respuesta esperada (definición,
 *   lista con cantidad, diferencia entre dos cosas, caso, fórmula, cálculo).
 * - Ni el frente ni la pista dejan deducir el dorso (nada de iniciales,
 *   sinónimos o la palabra clave en la pista; las reglas mnemotécnicas van en `why`).
 */
import type { ExerciseMode, FlashcardExercise, SourceRef, WrittenExercise } from './model'

/** Fuente genérica: reemplazala por las de la materia (apunte, bibliografía, clase…). */
export const src = (label: string, kind: SourceRef['kind'] = 'apunte'): SourceRef => ({ kind, label })

interface FcOpts {
  /** Lista de puntos del dorso. */
  points?: string[]
  hint: string
  /** Cómo justificarlo / cómo decirlo en el examen. */
  why: string
  d?: 1 | 2 | 3
  mode?: ExerciseMode
  context?: string
}

export function fc(id: string, conceptIds: string[], prompt: string, answer: string, o: FcOpts): FlashcardExercise {
  return {
    id,
    kind: 'flashcard',
    mode: o.mode ?? 'recuperacion',
    difficulty: o.d ?? 1,
    conceptIds,
    prompt,
    context: o.context,
    answer,
    points: o.points,
    hint: o.hint,
    explanation: o.why,
  }
}

interface OralOpts {
  hint: string
  /** Qué está midiendo la pregunta. */
  why: string
  d?: 1 | 2 | 3
  context?: string
  errors?: string[]
  mode?: ExerciseMode
}

/** Criterios: textos con peso igual (o [texto, peso]). */
export function oral(
  id: string,
  conceptIds: string[],
  prompt: string,
  model: string,
  criteria: (string | [string, number])[],
  o: OralOpts,
): WrittenExercise {
  return {
    id,
    kind: 'written',
    mode: o.mode ?? 'justificacion',
    difficulty: o.d ?? 2,
    conceptIds,
    prompt,
    context: o.context,
    hint: o.hint,
    explanation: o.why,
    model,
    criteria: criteria.map((c) => (typeof c === 'string' ? { text: c, weight: 1 } : { text: c[0], weight: c[1] })),
    commonErrors: o.errors,
  }
}
