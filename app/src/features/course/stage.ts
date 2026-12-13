import type { ConceptStatus, ModuleProgress } from '../../learning/mastery'

export const STAGE_LABEL: Record<ModuleProgress['stage'], string> = {
  pendiente: 'Pendiente',
  visto: 'Visto',
  estudiado: 'Estudiado',
  practicado: 'Practicado',
  demostrado: 'Demostrado',
}

export const STATUS_LABEL: Record<ConceptStatus, string> = {
  'sin-evidencia': 'Sin evidencia',
  refuerzo: 'Necesita refuerzo',
  'en-progreso': 'En progreso',
  demostrado: 'Demostrado',
}

export const STATUS_TONE: Record<ConceptStatus, 'neutral' | 'warning' | 'relation' | 'mastery'> = {
  'sin-evidencia': 'neutral',
  refuerzo: 'warning',
  'en-progreso': 'relation',
  demostrado: 'mastery',
}
