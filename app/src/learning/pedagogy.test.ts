import { describe, expect, it } from 'vitest'
import { auditChoiceCues, canInterleave, competencyState, maxTutorLevel, recommendReview, validateActivity, type LearningActivityContract } from './pedagogy'

const activity: LearningActivityContract = {
  activityId: 'a1',
  objectiveId: 'topic-01-interrupciones-y-syscalls',
  competencyId: 'syscalls-recovery',
  cognitiveOperation: 'predict',
  format: 'choice',
  prompt: '¿Qué ocurre después de una syscall?',
  expectedResponse: 'cambio de modo y atención del kernel',
  correctionCriteria: [{ id: 'c1', text: 'explica el cambio de modo', weight: 1 }],
  sourceRefs: [{ sourceId: 'src-1', locator: 'página 2', verificationStatus: 'verified_primary' }],
  prerequisiteCompetencyIds: [],
  hintLadder: ['metacognitive_question', 'conceptual_hint', 'procedural_hint', 'analogous_example', 'original_solution'],
  assessmentMode: 'ordinary',
  cueAuditStatus: 'mechanical_pass',
}

describe('contrato pedagógico', () => {
  it('valida actividad trazable y detecta campos ausentes', () => {
    expect(validateActivity(activity)).toEqual([])
    expect(validateActivity({ ...activity, sourceRefs: [], correctionCriteria: [] }).map((x) => x.field)).toEqual(['correctionCriteria', 'sourceRefs'])
  })

  it('ordena ayudas y no confunde ayuda con independencia', () => {
    expect(maxTutorLevel('conceptual_hint', 'original_solution')).toBe('original_solution')
    expect(competencyState([{ score: 1, independent: true, transferable: false, helpLevel: 'none', difficulty: 1, at: '1' }])).toBe('practicing')
    expect(competencyState([
      { score: 1, independent: true, transferable: false, helpLevel: 'none', difficulty: 1, at: '1' },
      { score: 0.9, independent: true, transferable: false, helpLevel: 'none', difficulty: 2, at: '2' },
    ])).toBe('independent')
  })

  it('recomienda repaso inmediato ante errores y distingue transferencia', () => {
    const review = recommendReview({ daysSinceLastAttempt: 3, lastScore: 0.3, independent: false, helpLevel: 'procedural_hint', recurringErrors: 2, difficulty: 2 })
    expect(review.daysUntilReview).toBe(0)
    expect(review.reasons).toContain('errores recurrentes')
  })

  it('audita pistas mecánicas y habilita intercalado solo con fundamentos', () => {
    expect(auditChoiceCues('Definí el concepto de planificación', ['Una respuesta corta', 'Una respuesta correcta excesivamente larga y específica'], [1]).status).toBe('mechanical_warning')
    expect(canInterleave(['introduced', 'practicing'])).toBe(false)
    expect(canInterleave(['practicing', 'independent'])).toBe(true)
  })
})
