/** Contratos puros para tutoría, evaluación, espaciado e higiene anti-cue. */

export type TutorLevel = 'none' | 'metacognitive_question' | 'conceptual_hint' | 'procedural_hint' | 'analogous_example' | 'original_solution'
export type CognitiveOperation = 'evoke' | 'complete' | 'order' | 'classify' | 'relate' | 'interpret' | 'predict' | 'calculate' | 'partial_solve' | 'spot_error' | 'compare' | 'explain' | 'transfer'
export type AssessmentMode = 'ordinary' | 'mock_exam'
export type CompetencyState = 'not_explored' | 'introduced' | 'practicing' | 'independent' | 'transferable' | 'exam_ready'

export interface ActivityEvidenceRef {
  sourceId: string
  locator: string
  verificationStatus: 'verified_primary' | 'corroborated' | 'single_source' | 'pending_review' | 'pending_visual_check' | 'conflicting' | 'external_only'
}

export interface LearningActivityContract {
  activityId: string
  objectiveId: string
  competencyId: string
  cognitiveOperation: CognitiveOperation
  format: string
  prompt: string
  expectedResponse: string
  correctionCriteria: { id: string; text: string; weight: number }[]
  sourceRefs: ActivityEvidenceRef[]
  prerequisiteCompetencyIds: string[]
  hintLadder: TutorLevel[]
  assessmentMode: AssessmentMode
  cueAuditStatus: 'mechanical_pass' | 'mechanical_warning' | 'semantic_pending' | 'semantic_pass'
}

export interface ContractIssue {
  field: string
  message: string
}

const TUTOR_ORDER: TutorLevel[] = ['none', 'metacognitive_question', 'conceptual_hint', 'procedural_hint', 'analogous_example', 'original_solution']

export function tutorRank(level: TutorLevel): number {
  return TUTOR_ORDER.indexOf(level)
}

export function maxTutorLevel(...levels: TutorLevel[]): TutorLevel {
  return levels.reduce((max, level) => (tutorRank(level) > tutorRank(max) ? level : max), 'none' as TutorLevel)
}

export function validateActivity(activity: LearningActivityContract): ContractIssue[] {
  const issues: ContractIssue[] = []
  const required: [keyof LearningActivityContract, string][] = [
    ['activityId', 'falta ID estable'],
    ['objectiveId', 'falta objetivo curricular'],
    ['competencyId', 'falta competencia'],
    ['format', 'falta formato'],
    ['prompt', 'falta consigna'],
    ['expectedResponse', 'falta respuesta esperada'],
  ]
  for (const [field, message] of required) if (!String(activity[field] ?? '').trim()) issues.push({ field, message })
  if (!activity.correctionCriteria.length) issues.push({ field: 'correctionCriteria', message: 'toda actividad necesita criterio de corrección' })
  if (!activity.sourceRefs.length) issues.push({ field: 'sourceRefs', message: 'toda actividad necesita evidencia trazable' })
  if (!activity.hintLadder.includes('original_solution')) issues.push({ field: 'hintLadder', message: 'la escalera debe contemplar solución original' })
  if (activity.assessmentMode === 'ordinary' && activity.format.toLowerCase().includes('desarrollo largo')) issues.push({ field: 'assessmentMode', message: 'el desarrollo largo queda reservado al simulacro' })
  return issues
}

export interface CompetencyEvidence {
  score: number
  independent: boolean
  transferable: boolean
  helpLevel: TutorLevel
  difficulty: 1 | 2 | 3
  at: string
}

export function competencyState(evidence: CompetencyEvidence[]): CompetencyState {
  if (!evidence.length) return 'not_explored'
  const independent = evidence.filter((x) => x.independent && x.helpLevel === 'none' && x.score >= 0.75)
  const transfer = evidence.filter((x) => x.transferable && x.independent && x.score >= 0.7)
  const recent = evidence.slice(-3)
  if (transfer.length >= 2) return 'exam_ready'
  if (transfer.length >= 1) return 'transferable'
  if (independent.length >= 2) return 'independent'
  if (recent.some((x) => x.score >= 0.5)) return 'practicing'
  return 'introduced'
}

export interface ReviewSignals {
  daysSinceLastAttempt: number
  lastScore: number
  independent: boolean
  helpLevel: TutorLevel
  recurringErrors: number
  transferScore?: number
  difficulty: 1 | 2 | 3
}

export interface ReviewRecommendation {
  daysUntilReview: number
  urgency: 'now' | 'soon' | 'scheduled' | 'later'
  reasons: string[]
  policyVersion: string
}

/** Política inicial explicable; no pretende ser un intervalo óptimo universal. */
export function recommendReview(s: ReviewSignals): ReviewRecommendation {
  const reasons: string[] = []
  let days = s.difficulty === 3 ? 4 : s.difficulty === 2 ? 6 : 8
  if (s.lastScore < 0.5) { days = 0; reasons.push('puntaje bajo') }
  if (!s.independent) { days = Math.min(days, 1); reasons.push('resultado asistido') }
  if (s.helpLevel !== 'none') { days = Math.min(days, 2); reasons.push('se usó ayuda') }
  if (s.recurringErrors >= 2) { days = 0; reasons.push('errores recurrentes') }
  if (s.transferScore !== undefined && s.transferScore < 0.5) { days = Math.min(days, 1); reasons.push('transferencia débil') }
  if (s.daysSinceLastAttempt >= days && days > 0) { days = 0; reasons.push('repaso vencido') }
  if (!reasons.length) reasons.push('éxito independiente y dificultad observada')
  const urgency = days === 0 ? 'now' : days <= 2 ? 'soon' : days <= 7 ? 'scheduled' : 'later'
  return { daysUntilReview: days, urgency, reasons, policyVersion: 'g4-signals-v1' }
}

export interface CueAuditResult {
  status: 'mechanical_pass' | 'mechanical_warning'
  warnings: string[]
}

export function auditChoiceCues(prompt: string, options: string[], correctIndexes: number[]): CueAuditResult {
  const warnings: string[] = []
  if (options.length < 2) warnings.push('faltan alternativas para auditar')
  const lengths = options.map((x) => x.trim().length)
  if (lengths.length > 1 && Math.max(...lengths) > Math.max(20, Math.min(...lengths) * 2.2)) warnings.push('una alternativa es mucho más larga')
  const correct = new Set(correctIndexes)
  if (correct.size && [...correct].some((i) => i < 0 || i >= options.length)) warnings.push('índice correcto fuera de rango')
  const normalizedPrompt = prompt.toLocaleLowerCase()
  const revealing = options.some((option) => option.toLocaleLowerCase().split(/\W+/).filter((word) => word.length >= 7 && normalizedPrompt.includes(word)).length >= 2)
  if (revealing) warnings.push('hay términos de la consigna repetidos en una alternativa')
  return { status: warnings.length ? 'mechanical_warning' : 'mechanical_pass', warnings }
}

export function canInterleave(prerequisiteStates: CompetencyState[]): boolean {
  return prerequisiteStates.length > 0 && prerequisiteStates.every((state) => ['practicing', 'independent', 'transferable', 'exam_ready'].includes(state))
}
