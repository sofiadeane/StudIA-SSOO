/**
 * Modelo de contenidos académicos para una materia configurable.
 *
 * Todo el contenido académico (src/course/modules, exams, plan, coverage)
 * respeta estos tipos. La UI recibe objetos con esta forma y nunca conoce
 * archivos de contenido concretos: agregar o corregir una lección es editar
 * datos, no componentes.
 */

// ─── Fuentes y trazabilidad ─────────────────────────────────────────────

export type SourceKind =
  | 'teorica' // transcript de clase teórica
  | 'practica' // transcript de clase práctica
  | 'bitacora' // PDF de bitácora teórica
  | 'slides' // PPTX / PDF de slides de práctica
  | 'repo' // repositorio de prácticas o ejemplos
  | 'tp' // trabajo práctico de la materia
  | 'examen' // parcial / final anterior
  | 'apunte' // apunte de estudiantes
  | 'ampliacion' // contenido externo a las fuentes principales

export interface SourceRef {
  kind: SourceKind
  /** Texto visible para identificar la fuente y su ubicación. */
  label: string
  /** Archivo (ruta relativa a StudIA/contenido o al repo). */
  file?: string
  /** Frase cercana, sección, página o diapositiva. */
  anchor?: string
}

/** Qué tan respaldada está una afirmación en las fuentes. */
export type Confidence = 'confirmado' | 'mencionado' | 'ampliacion' | 'incierto'

export type Priority = 'fundamental' | 'importante' | 'complementario' | 'contextual'

/** Código real del TP (resuelto por el snapshot de scripts/sync-tp.mjs). */
export interface TpRef {
  file: string
  lines?: [number, number]
  symbol?: string
}

// ─── Colores semánticos (ver styles/tokens.css) ─────────────────────────

/**
 * Cada color significa SIEMPRE lo mismo en toda la app:
 * theory=teoría/definiciones · concept=concepto clave · code=implementación ·
 * relation=relaciones · warning=errores frecuentes · activity=actividades ·
 * mastery=evaluación/dominio.
 */
export type Semantic = 'theory' | 'concept' | 'code' | 'relation' | 'warning' | 'activity' | 'mastery'

// ─── Bloques de lección ─────────────────────────────────────────────────

/** Etapa pedagógica (estructura A–J). Se muestra como etiqueta del bloque. */
export type Stage =
  | 'intuicion'
  | 'mapa'
  | 'teoria'
  | 'ejemplo'
  | 'codigo'
  | 'actividad'
  | 'ejercicio'
  | 'caso'
  | 'sintesis'
  | 'autoevaluacion'

interface BlockBase {
  stage?: Stage
  title?: string
}

/** A. El problema que origina el concepto. */
export interface IntuitionBlock extends BlockBase {
  type: 'intuition'
  problem: string
  paragraphs: string[]
  source?: SourceRef
}

export interface TextBlock extends BlockBase {
  type: 'text'
  /** Párrafos cortos. Soporta `código` y **negrita**. */
  paragraphs: string[]
  source?: SourceRef
}

/** Definición técnica formal (color teoría). */
export interface DefinitionBlock extends BlockBase {
  type: 'definition'
  term: string
  definition: string
  /** "En criollo": la versión informal. */
  plain?: string
  source?: SourceRef
  confidence?: Confidence
}

/** Traductor de lenguaje informal → terminología académica para el parcial. */
export interface TermsBlock extends BlockBase {
  type: 'terms'
  items: { informal: string; technical: string; note?: string }[]
}

/** Analogía con su límite explícito (dónde deja de valer). */
export interface AnalogyBlock extends BlockBase {
  type: 'analogy'
  body: string
  limits: string
}

export interface PointsBlock extends BlockBase {
  type: 'points'
  items: { title: string; body: string; icon?: string }[]
  semantic?: Semantic
}

/** Tabla comparativa. La primera columna es el criterio. */
export interface TableBlock extends BlockBase {
  type: 'table'
  columns: string[]
  rows: string[][]
  caption?: string
}

/** Paso a paso visual numerado. */
export interface StepsBlock extends BlockBase {
  type: 'steps'
  steps: { title: string; body: string }[]
}

/** Cadena de componentes (capas, pipeline) con simulación opcional. */
export interface FlowBlock extends BlockBase {
  type: 'flow'
  direction?: 'vertical' | 'horizontal'
  nodes: { id: string; label: string; sub?: string; detail: string; semantic?: Semantic }[]
  /** Etiqueta de la flecha entre nodo i e i+1. */
  edges?: string[]
  simulation?: { label: string; steps: { nodeId: string; text: string }[] }
}

/** Diagrama de secuencia: actores en columnas, mensajes en orden. */
export interface SequenceBlock extends BlockBase {
  type: 'sequence'
  actors: { id: string; label: string; semantic?: Semantic }[]
  messages: { from: string; to: string; label: string; note?: string; reply?: boolean }[]
}

/** Línea de tiempo de CPU/cola para resolver una traza paso a paso. */
export interface GanttBlock extends BlockBase {
  type: 'gantt'
  end: number
  lanes: { label: string; intervals: { label: string; start: number; end: number; semantic?: Semantic }[] }[]
  source?: SourceRef
}

/**
 * Mapa conceptual. Los nodos se ubican en una grilla (col, row empiezan en 0)
 * para que el diagrama sea legible sin un motor de layout.
 */
export interface ConceptMapBlock extends BlockBase {
  type: 'map'
  nodes: { id: string; label: string; col: number; row: number; semantic?: Semantic; detail?: string }[]
  edges: { from: string; to: string; label?: string }[]
}

/** Ilustración conceptual auxiliar, dibujada como SVG accesible y reutilizable. */
export interface IllustrationBlock extends BlockBase {
  type: 'illustration'
  kind: 'runtime' | 'http' | 'persistence' | 'layers'
  caption?: string
}

/** Código con anotaciones por rango de líneas (de un repo de la cursada). */
export interface CodeBlock extends BlockBase {
  type: 'code'
  lang: 'js' | 'ts' | 'jsx' | 'json' | 'bash' | 'http' | 'yaml' | 'docker' | 'html' | 'css' | 'text'
  code: string
  source?: SourceRef
  /** Rangos 1-based relativos al fragmento mostrado. */
  notes?: { lines: [number, number]; text: string }[]
  caption?: string
}

/** Código real del TP desde el snapshot. */
export interface TpBlock extends BlockBase {
  type: 'tp'
  intro: string
  ref: TpRef
  explanation: string[]
  why?: string
}

/**
 * Playground editable (Sandpack): código que se puede tocar y ver correr en el
 * navegador. Sirve para afinar un concepto con un ejemplo chico, no para
 * resolver el TP. Necesita internet (el bundler de Sandpack corre en la nube).
 */
export interface PlaygroundBlock extends BlockBase {
  type: 'playground'
  template: 'react' | 'vanilla'
  /** Ruta → contenido. Para React, el punto de entrada es `/App.js`. */
  files: Record<string, string>
  /** Archivo que se abre primero en el editor. */
  active?: string
  /** Dependencias extra de npm (además de React), con versión exacta. */
  dependencies?: Record<string, string>
  /** Consigna: qué cambiar. */
  task: string[]
  /** Cómo darte cuenta de que te salió (lo que tenés que ver en la vista previa). */
  check?: string[]
}

export interface CalloutBlock extends BlockBase {
  type: 'callout'
  /**
   * tip · warning (error frecuente) · prof (lo que remarcó la cátedra) ·
   * verify (discrepancia / vigencia incierta) · extension (ampliación externa) ·
   * exam (cómo se pregunta en el parcial)
   */
  tone: 'tip' | 'warning' | 'prof' | 'verify' | 'extension' | 'exam'
  body: string
  source?: SourceRef
}

/**
 * Mini-repaso de arranque de módulo: cada concepto con su idea en criollo,
 * un ejemplo y la definición formal (desplegable, para el examen).
 */
export interface ReviewBlock extends BlockBase {
  type: 'review'
  items: { term: string; idea: string; example?: string; formal: string }[]
}

/** Diagrama circular (procesos que se retroalimentan: el último paso vuelve al primero). */
export interface CycleBlock extends BlockBase {
  type: 'cycle'
  center: string
  nodes: { label: string; detail: string; semantic?: Semantic }[]
  /** Qué viaja del último paso al primero. */
  loop?: string
  caption?: string
}

/** Ejercicios intercalados en la lección. */
export interface ExerciseBlock extends BlockBase {
  type: 'exercise'
  ids: string[]
}

/** H. Aplicación a un caso: escenario + preguntas a desarrollar o ejercicios. */
export interface CaseBlock extends BlockBase {
  type: 'case'
  scenario: string[]
  exerciseIds: string[]
}

/** I. Síntesis: ideas y relaciones para recordar. */
export interface SummaryBlock extends BlockBase {
  type: 'summary'
  ideas: string[]
  relations?: string[]
}

export type Block =
  | IntuitionBlock
  | TextBlock
  | DefinitionBlock
  | TermsBlock
  | AnalogyBlock
  | PointsBlock
  | TableBlock
  | StepsBlock
  | FlowBlock
  | SequenceBlock
  | GanttBlock
  | ConceptMapBlock
  | IllustrationBlock
  | CodeBlock
  | TpBlock
  | PlaygroundBlock
  | CalloutBlock
  | ReviewBlock
  | CycleBlock
  | ExerciseBlock
  | CaseBlock
  | SummaryBlock

// ─── Ejercicios ─────────────────────────────────────────────────────────

/** Modalidad pedagógica (sección 9 del master prompt). */
export type ExerciseMode =
  | 'reconocimiento'
  | 'relacionamiento'
  | 'interpretacion'
  | 'diagnostico'
  | 'construccion'
  | 'justificacion'
  | 'aplicacion'
  | 'recuperacion'

interface ExerciseBase {
  id: string
  mode: ExerciseMode
  /** 1 = directo · 2 = requiere relacionar · 3 = caso / transferencia */
  difficulty: 1 | 2 | 3
  conceptIds: string[]
  prompt: string
  /** Contexto opcional (escenario, código) antes de la consigna. */
  context?: string
  code?: { lang: CodeBlock['lang']; code: string }
  /** Pista: orienta sin dar la respuesta. */
  hint: string
  /** Explicación completa: se muestra tras el 2º intento o a pedido. */
  explanation: string
  /** Metadata pedagógica y trazabilidad opcional de la actividad. */
  objectiveId?: string
  competencyId?: string
  cognitiveOperation?: string
  sourceRefs?: SourceRef[]
  assessmentMode?: 'ordinary' | 'mock_exam'
}

export interface ChoiceExercise extends ExerciseBase {
  kind: 'choice'
  /** feedback: por qué esa opción es correcta o qué parte del razonamiento falla. */
  options: { text: string; feedback: string }[]
  /** Índices correctos. Más de uno = selección múltiple. */
  answer: number[]
}

export interface TrueFalseExercise extends ExerciseBase {
  kind: 'truefalse'
  answer: boolean
}

export interface OrderExercise extends ExerciseBase {
  kind: 'order'
  /** En el orden CORRECTO; la UI los mezcla. */
  items: string[]
}

export interface MatchExercise extends ExerciseBase {
  kind: 'match'
  /** Pares correctos; la UI mezcla la columna derecha. */
  pairs: { left: string; right: string }[]
}

export interface ClassifyExercise extends ExerciseBase {
  kind: 'classify'
  buckets: string[]
  /** bucket = índice en `buckets`. */
  items: { text: string; bucket: number }[]
}

/** Diagnóstico: marcar las afirmaciones / decisiones problemáticas. */
export interface SpotExercise extends ExerciseBase {
  kind: 'spot'
  statements: { text: string; wrong: boolean; why: string }[]
}

/** Pregunta a desarrollar con autocorrección guiada por rúbrica. */
export interface WrittenExercise extends ExerciseBase {
  kind: 'written'
  /** Criterios de corrección: cada uno es un punto que la respuesta debe cubrir. */
  criteria: { text: string; weight: number }[]
  /** Respuesta modelo (introducción, desarrollo, terminología, justificación). */
  model: string
  /** Ejemplos de respuestas de distinta calidad, con comentario. */
  levels?: { level: 'insuficiente' | 'aceptable' | 'excelente'; answer: string; comment: string }[]
  commonErrors?: string[]
}

/**
 * Flashcard de recuperación activa: frente (prompt + context) y dorso.
 * El frente tiene que pedir algo concreto y no dejar deducir el dorso.
 * El estudiante se autoevalúa (la sabía / a medias / no la sabía).
 */
export interface FlashcardExercise extends ExerciseBase {
  kind: 'flashcard'
  /** Respuesta del dorso (RichText). */
  answer: string
  /** Puntos que tiene que contener la respuesta (lista del dorso). */
  points?: string[]
}

export type Exercise =
  | FlashcardExercise
  | ChoiceExercise
  | TrueFalseExercise
  | OrderExercise
  | MatchExercise
  | ClassifyExercise
  | SpotExercise
  | WrittenExercise

// ─── Lecciones y módulos ────────────────────────────────────────────────

export interface Lesson {
  id: string
  title: string
  /** Minutos de concentración efectiva estimados. */
  minutes: number
  /** Una línea: qué vas a poder hacer al terminar. */
  goal: string
  conceptIds: string[]
  blocks: Block[]
  sources: SourceRef[]
}

export interface Concept {
  id: string
  name: string
  /** Una o dos líneas, en lenguaje técnico de la cátedra. */
  definition: string
  moduleId: string
  /** Conceptos que conviene dominar antes. */
  prereqs?: string[]
}

export interface Module {
  id: string
  order: number
  /** Código corto visible: "M03". */
  code: string
  title: string
  tagline: string
  priority: Priority
  /** Por qué tiene esa prioridad para el parcial. */
  priorityWhy: string
  /** Minutos estimados totales (concentración efectiva). */
  minutes: number
  /** Qué problema o necesidad aborda el módulo. */
  problem: string
  /** Mapa conceptual de la vista previa. */
  map: ConceptMapBlock
  keyConcepts: Concept[]
  /** Ids de módulos que conviene haber hecho antes. */
  prereqModules: string[]
  prereqKnowledge: string[]
  /** "Al terminar deberías poder…" */
  outcomes: string[]
  /** Relación con las prácticas y el TP. */
  practiceLink: string
  /** Clases donde se enseñó: "Teórica 04", "Práctica 06"… */
  classes: string[]
  /** Ejercicios del diagnóstico para intentar saltear el módulo (4–6). */
  diagnostic: string[]
  lessons: Lesson[]
  exercises: Exercise[]
}

// ─── Evaluación ─────────────────────────────────────────────────────────

/** Pregunta de parcial: un WrittenExercise con puntaje dentro de un simulacro. */
export interface ExamItem {
  exerciseId: string
  points: number
}

export interface MockExam {
  id: string
  title: string
  /** Tipo: 'parcial' (2 días) · 'tematico' · 'integrador'. */
  kind: 'parcial' | 'tematico' | 'integrador'
  minutes: number
  /** Caso práctico común a todas las consignas. */
  caseTitle: string
  caseText: string[]
  items: ExamItem[]
  /** Pregunta de parcial nuevas: viven acá (no en un módulo). */
  exercises: WrittenExercise[]
}

// ─── Planificación ──────────────────────────────────────────────────────

export type BlockKind = 'lectura' | 'visual' | 'practica' | 'recuperacion' | 'repaso' | 'simulacro' | 'pausa' | 'escritura'

export interface PlanBlock {
  id: string
  kind: BlockKind
  minutes: number
  title: string
  detail?: string
  /** Destinos: '/modulo/m03', '/leccion/m03/l2', '/simulacro/s1', '/repaso'… */
  links?: { label: string; to: string }[]
}

export interface PlanDay {
  id: string
  title: string
  focus: string
  /** Si es adaptativo, la UI agrega los módulos débiles detectados. */
  adaptive?: boolean
  blocks: PlanBlock[]
}

export interface StudyPlan {
  id: 'parcial' | 'recuperatorio'
  title: string
  intro: string
  days: PlanDay[]
}

// ─── Cobertura ──────────────────────────────────────────────────────────

export interface CoverageEntry {
  topic: string
  subtopics: string[]
  classes: string[]
  depth: 'alta' | 'media' | 'mencion'
  implementation: string
  tp: string
  evaluation: string
  confidence: Confidence
  priority: Priority
  moduleId: string
  lessonIds: string[]
  notes?: string
}

// ─── Snapshot del TP ────────────────────────────────────────────────────

export interface TpFile {
  path: string
  lines: number
  content: string
}

export interface TpTreeNode {
  name: string
  path: string
  kind: 'dir' | 'file'
  role?: string
  children?: TpTreeNode[]
}

/** Recorrido guiado por el código real del TP. */
export interface TourStep {
  title: string
  ref: TpRef
  look: string
  explanation: string
  calls?: string
  why?: string
  /** Qué te podrían preguntar en el parcial sobre este paso. */
  defense?: string
}

export interface Tour {
  id: string
  title: string
  emoji: string
  goal: string
  conceptIds: string[]
  /** Módulos del curso a los que se vincula. */
  moduleIds?: string[]
  steps: TourStep[]
}
