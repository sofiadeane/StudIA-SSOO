import { describe, expect, it } from 'vitest'
import { getModule } from '..'

describe('piloto M03 planificación', () => {
  const module = getModule('m03')!

  it('tiene cuatro lecciones, diagnóstico variado y todas las actividades trazables', () => {
    expect(module.lessons).toHaveLength(4)
    expect(module.diagnostic).toHaveLength(4)
    expect(new Set(module.diagnostic.map((id) => module.exercises.find((e) => e.id === id)?.kind))).toEqual(new Set(['flashcard', 'classify', 'order', 'spot']))
    for (const exercise of module.exercises) {
      expect(exercise.objectiveId).toBeTruthy()
      expect(exercise.competencyId).toBeTruthy()
      expect(exercise.cognitiveOperation).toBeTruthy()
      expect(exercise.sourceRefs?.length).toBeGreaterThan(0)
      expect(exercise.sourceRefs?.every((ref) => ref.file && ref.anchor && ref.label.includes('source_id'))).toBe(true)
    }
  })

  it('mantiene fading, transferencia y supuestos explícitos', () => {
    const transfer = module.exercises.find((e) => e.id === 'm03-e10')!
    const written = module.exercises.filter((e) => e.kind === 'written')
    expect(transfer.difficulty).toBe(3)
    expect(transfer.cognitiveOperation).toBe('transfer')
    expect(written.every((e) => e.kind === 'written' && e.criteria.length >= 2 && e.model.length > 150)).toBe(true)
    expect(module.lessons[3].blocks.some((block) => block.type === 'case')).toBe(true)
  })

  it('presenta la teoría inicial como una explicación continua y ejemplificada', () => {
    const theory = module.lessons[0].blocks.find((block) => block.type === 'text')
    expect(theory?.type).toBe('text')
    if (theory?.type !== 'text') return
    expect(theory.paragraphs.length).toBeGreaterThanOrEqual(5)
    expect(theory.paragraphs.join(' ')).toContain('A ocupa la CPU')
    expect(theory.paragraphs.join(' ')).toContain('proceso interactivo')
    expect(theory.source?.label).toContain('source_id')
  })
})
