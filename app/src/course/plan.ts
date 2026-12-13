import type { StudyPlan } from './model'

const day = (id: string, title: string) => ({ id, title, focus: 'Reemplazá este foco por la prioridad de la materia.', blocks: [{ id: `${id}-b1`, kind: 'lectura' as const, minutes: 30, title: 'Estudiar el módulo de ejemplo', detail: 'Usá este bloque como plantilla para organizar una jornada.', links: [{ label: 'Módulo de ejemplo', to: '/modulo/m00' }] }, { id: `${id}-b2`, kind: 'practica' as const, minutes: 20, title: 'Practicar y revisar', links: [{ label: 'Práctica', to: '/practica' }] }] })

export const plans: StudyPlan[] = [{ id: 'parcial', title: 'Plan de estudio', intro: 'Plantilla de planificación. Ajustá jornadas, tiempos y enlaces a la materia concreta.', days: [day('a1', 'Jornada 1 · Primer recorrido')] }, { id: 'recuperatorio', title: 'Plan de refuerzo', intro: 'Plantilla para un segundo recorrido adaptativo basado en errores y conceptos débiles.', days: [day('b1', 'Jornada 1 · Refuerzo')] }]
