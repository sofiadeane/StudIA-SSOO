# Feature Design — exam-bank

- Related spec: `specs/features/exam-bank/spec.md`
- Estado: proposed / pendiente de aprobación

## Solución propuesta

Pipeline por PDF: inventariar/hash → extraer por página → detectar bloques/preguntas → normalizar registros → revisar visualmente casos complejos → clasificar con estados de evidencia → calcular estadísticas desde JSON/JSONL.

## Flujo de datos

```mermaid
flowchart LR
  PDF[54 PDFs originales] --> INV[exam source inventory + SHA]
  INV --> EXT[extractor por página]
  EXT --> REVIEW[errores y revisión visual]
  REVIEW --> EXAMS[exams.json]
  REVIEW --> QUESTIONS[questions.jsonl]
  QUESTIONS --> FAM[archetypes + family_id]
  QUESTIONS --> TOPICS[question-topic-index]
  QUESTIONS --> STATS[statistics determinísticas]
  EXAMS --> AUDIT[reconciliación y reporte]
```

## Contratos

`Exam` seguirá `specs/04-data-contracts.md` con `examId`, `sourceId`, fecha y estado, páginas, formato y preguntas. `ExamQuestion` tendrá `questionId`, `examId`, `originalPrompt`, `page`, sección, topics, skills, `familyId`, `variantOf`, solución separada, procedencia, estado de solución y `EvidenceRef`.

Los IDs serán estables por `source_id` + página + número/ordinal de pregunta. Si la detección de número es incierta, se conserva un ordinal estable y `question_number_status: unknown`.

## Extracción y revisión visual

El texto se extrae por página física. Se registran páginas sin texto, tablas, grafos, Gantt, diagramas, columnas o disposición relevante. La extracción no reconstruye visuales desde texto incompleto. Los casos visuales quedan en una lista auditable y no se completan por inferencia.

## Estadísticas

Un script calcula exámenes por año/período, preguntas por tema, exámenes que incluyen cada tema, secciones, familias/variantes, tendencias y combinaciones. Los resultados incluyen denominadores y faltantes; no se expresan como probabilidad predictiva.

## Archivos reales afectados

| Ruta | Cambio tras aprobación | Motivo |
|---|---|---|
| `scripts/` | nuevo extractor/normalizador | reproducibilidad |
| `knowledge-base/exams/` | nuevos JSON/JSONL | banco normalizado |
| `reports/exam-bank-analysis.md` | nuevo | análisis descriptivo |
| `audits/exam-*.md` | nuevos | reconciliación y auditoría |
| `sources/shared/finales/` | nunca modificar | originales |

## Idempotencia y privacidad

Los registros se regeneran en áreas derivadas a partir de hashes y IDs estables; no se duplican preguntas. Resoluciones de origen desconocido permanecen etiquetadas. No se mezclan perfiles ni progreso.

## Riesgos y decisiones pendientes

Resolver 54 vs 55 con evidencia de la usuaria/material. Determinar extractor PDF disponible en CI. Definir umbral y revisión humana para separar preguntas. No etiquetar familias solo por similitud superficial. Confirmar si las soluciones de los PDFs son oficiales, docentes o estudiantiles.

## Gate

No implementar extracción ni estadísticas hasta aprobación explícita de esta propuesta G2.
