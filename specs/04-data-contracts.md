# Data Contracts — contratos conceptuales iniciales

Los siguientes contratos son conceptuales. G0 debe mapearlos a los tipos reales de StudIA y proponer cambios compatibles. No crear duplicados de tipos existentes sin necesidad.

## Source

```ts
interface Source {
  sourceId: string;
  originalFilename: string;
  relativePath: string;
  sourceType: 'pdf' | 'vtt' | 'srt' | 'markdown' | 'pptx' | 'docx' | 'other';
  provenance: 'official_program' | 'faculty_material' | 'faculty_video' | 'exam' | 'exam_solution' | 'student_notes' | 'external' | 'generated';
  sha256: string;
  extractionStatus: 'pending' | 'complete' | 'partial' | 'failed' | 'visual_review_required';
  metadata: Record<string, string | number | null>;
}
```

## Evidence reference

```ts
interface EvidenceRef {
  sourceId: string;
  locatorType: 'pdf_page' | 'video_timestamp' | 'slide' | 'heading' | 'file_range';
  locator: string;
  evidenceKind: 'direct' | 'paraphrase' | 'assessment' | 'solution_reference' | 'inference';
  verificationStatus: 'verified_primary' | 'corroborated' | 'single_source' | 'conflicting' | 'pending_visual_check' | 'pending_review' | 'external_only';
}
```

## Knowledge claim

```ts
interface KnowledgeClaim {
  claimId: string;
  topicIds: string[];
  statement: string;
  explanation?: string;
  evidence: EvidenceRef[];
  conflicts: string[];
  verificationStatus: EvidenceRef['verificationStatus'];
}
```

## Exam and question

```ts
interface Exam {
  examId: string;
  date: string | null;
  dateStatus: 'confirmed' | 'ambiguous' | 'unknown';
  sourceId: string;
  pages: string[];
  format: string | null;
  questions: string[];
}

interface ExamQuestion {
  questionId: string;
  examId: string;
  section: 'theory' | 'practice' | 'integrative' | 'unknown';
  originalPrompt: string;
  topicIds: string[];
  skills: string[];
  familyId: string | null;
  variantOf: string[];
  solution: string | null;
  solutionProvenance: string | null;
  solutionStatus: 'verified' | 'partially_verified' | 'unverified' | 'missing' | 'conflicting';
  evidence: EvidenceRef[];
}
```

## Video transcript

```ts
interface VideoTranscript {
  videoId: string;
  title: string;
  originalSubtitlePath: string;
  canonicalSubtitlePath: string;
  markdownPath: string | null;
  sha256: string;
  turn: string | null;
  classNumber: string | null;
  turnEvidence: EvidenceRef[];
  topicIds: string[];
  metadataStatus: 'explicit' | 'partial' | 'unknown';
}
```

## Student profile

```ts
interface StudentProfile {
  studentId: 'sofia' | 'agus' | string;
  displayName: string;
  originInstitution: string | null;
  baselineStatus: 'not_assessed' | 'assessed';
  privateProfilePath: string;
}
```

## Student competency state

```ts
interface CompetencyState {
  studentId: string;
  competencyId: string;
  state: 'not_explored' | 'introduced' | 'practicing' | 'independent' | 'transferable' | 'exam_ready';
  attempts: number;
  independentSuccesses: number;
  assistedSuccesses: number;
  hintLevelUsed: number | null;
  lastPracticedAt: string | null;
  nextReviewAt: string | null;
  recurringMisconceptions: string[];
}
```

## Contract rules

- IDs estables y referencias validadas.
- No almacenar progreso en los módulos comunes.
- No incluir perfil ni progreso en el ZIP de distribución.
- No almacenar campos calculados como hechos de origen.
- Los esquemas reales deben versionarse y probar compatibilidad.
- Si el framework actual de StudIA utiliza otro patrón, documentar un mapping antes de modificarlo.
