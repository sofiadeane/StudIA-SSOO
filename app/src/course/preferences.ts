/**
 * Preferencias del curso: los “protocolos” de cada StudIA.
 *
 * Al armar un StudIA nuevo, la IA pregunta primero “¿default o personalizado?”
 * (ver CLAUDE.md en la raíz). Con default se usa DEFAULT tal cual; con
 * personalizado se parte de DEFAULT y se cambia lo que la persona elija.
 * El registro de qué se eligió en cada StudIA vive en PROTOCOLOS.md.
 */
import type { Exercise } from './model'

export interface CoursePreferences {
  /** Profundidad: 'reemplazo' = la persona no lee el apunte (nada se elimina, auditoría de cobertura); 'orientativo' = guía conceptual. */
  depth: 'reemplazo' | 'orientativo'
  /** Tipos de ejercicio permitidos dentro de los módulos (lo verifica integrity.test.ts). */
  exerciseKinds: Exercise['kind'][]
  /** Cada módulo arranca con un mini-repaso (bloque `review`) en su primera lección. */
  requireReview: boolean
  /**
   * Definiciones formales:
   * - 'desplegable': explicación en criollo visible; la formal en un desplegable.
   * - 'visible': la formal se ve siempre.
   * - 'sin': solo la explicación en criollo (si no hay, se muestra la definición).
   */
  formalDefinitions: 'desplegable' | 'visible' | 'sin'
  /** Recursos didácticos que se priorizan al escribir lecciones (protocolo §2.4). */
  resources: ('ejemplos' | 'analogias' | 'diagramas')[]
  /** Formato de uso: 'duradero' (responsive, se mantiene) o 'descartable' (un examen puntual). */
  format: 'duradero' | 'descartable'
  /** Efectos de sonido (errores, flashcards, fin de módulo, pausas). */
  sounds: boolean
  /** Botón 🔊 para leer flashcards en voz alta. */
  speech: boolean
  /** Revisión con subagentes: flashcards por módulo + auditoría final, solo auditoría, o ninguna. */
  review: 'completa' | 'auditoria' | 'ninguna'
  /** Formato de la evaluación final: cambia las consignas de los simulacros. Siempre se pregunta. */
  evaluation: 'escrito' | 'oral'
}

/** Configuración default: a fondo, como reemplazo de los apuntes. */
export const DEFAULT: CoursePreferences = {
  depth: 'reemplazo',
  exerciseKinds: ['flashcard', 'match', 'order', 'classify', 'spot', 'written'],
  requireReview: true,
  formalDefinitions: 'desplegable',
  resources: ['ejemplos', 'analogias', 'diagramas'],
  format: 'duradero',
  sounds: true,
  speech: true,
  review: 'completa',
  evaluation: 'escrito',
}

/** Preferencias de ESTA materia. Para personalizar: { ...DEFAULT, campo: valor }. */
export const preferences: CoursePreferences = { ...DEFAULT }
