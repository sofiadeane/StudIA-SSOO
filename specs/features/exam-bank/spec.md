# Feature Specification — exam-bank

- Estado: implemented / pendiente de aceptación G2
- Owner: Sofía + Codex
- Fecha/versión: 2026-12-13 / G2-v1
- Related requirements: `prompts/claude/03-exam-bank-and-statistics.md`, `specs/MASTERPROMPT.md` §3, §5, §8, `specs/02-source-of-truth-and-provenance.md`, `specs/04-data-contracts.md`.

## Problema

Los finales históricos están disponibles como PDFs, pero todavía no existe un banco normalizado por examen y pregunta que preserve páginas, variantes, procedencia de resoluciones y estadísticas reproducibles.

## Estado de inspección

La inspección del 2026-12-13 encontró 54 PDFs reales en `sources/shared/finales/`, excluyendo `.DS_Store`. `audits/source-inventory.txt` también registra 54 filas de finales. La expectativa histórica de 55 no está resuelta: no se inventarán dos registros ni se declarará completa la serie sin evidencia.

Los nombres contienen fechas mayormente parseables, pero `Final 2017-19-12.pdf` y `Final 2018-06-07 .pdf` requieren conservar el nombre original y revisar el estado de fecha/espaciado antes de normalizar.

## Objetivo y resultado observable

Crear un banco trazable con un registro por PDF y una entidad por pregunta, acompañado de estadísticas determinísticas y una reconciliación explícita de la discrepancia 54 encontrados vs 55 esperados.

## Alcance

### Incluye

- Inventario por PDF/examen.
- Extracción por página física y preguntas/subapartados.
- Separación de consigna, resolución incluida y solución verificada.
- Temas, skills, prerrequisitos, tipo de ejercicio, integración, familias y variantes.
- Revisión visual de tablas, grafos, Gantt y diagramas.
- Estadísticas por examen, pregunta, sección, período, familia y combinaciones.

### No incluye

Inventar faltantes, considerar una resolución como correcta automáticamente, borrar variantes, inferir probabilidad futura, ni modificar PDFs originales.

## Requisitos funcionales

| ID | Requisito | Prioridad | Evidencia |
|---|---|---:|---|
| FR-EX-001 | Representar cada PDF encontrado o documentar una excepción. | Must | Prompt 03; 54 PDFs actuales |
| FR-EX-002 | Representar cada pregunta con fuente, página y texto original. | Must | `04-data-contracts.md` |
| FR-EX-003 | Conservar fechas originales y estados `confirmed`/`ambiguous`/`unknown`. | Must | Prompt 03; `02-source-of-truth-and-provenance.md` |
| FR-EX-004 | Separar consigna, resolución de origen y solución verificada. | Must | Prompt 03 |
| FR-EX-005 | Relacionar familias y variantes sin fusionar instancias. | Must | Constitución §3; Prompt 03 |
| FR-EX-006 | Generar estadísticas desde registros normalizados. | Must | Prompt 03 |
| FR-EX-007 | Registrar revisión visual, errores y faltantes. | Must | `07-quality-and-acceptance.md` |

## Requisitos no funcionales

| ID | Requisito | Criterio verificable |
|---|---|---|
| NFR-EX-001 | Determinismo | Misma entrada y versión producen mismos IDs, registros y estadísticas. |
| NFR-EX-002 | No destrucción | Bytes y hashes de PDFs sin cambios. |
| NFR-EX-003 | Trazabilidad | Cada pregunta apunta a `source_id`, PDF y página física. |
| NFR-EX-004 | Incertidumbre | Fechas, temas y soluciones no confirmadas quedan marcados. |

## Salidas

- `knowledge-base/exams/exams.json`
- `knowledge-base/exams/questions.jsonl`
- `knowledge-base/exams/exercise-archetypes.json`
- `knowledge-base/exams/question-topic-index.json`
- `knowledge-base/exams/exam-statistics.json`
- `reports/exam-bank-analysis.md`
- `audits/exam-extraction-audit.md`
- `audits/exam-count-reconciliation.md`

## Criterios de aceptación

- Given los 54 PDFs actuales, When se ejecuta el inventario, Then los 54 quedan representados o excepcionados.
- Given una fecha ambigua, When se normaliza, Then conserva el nombre y queda `ambiguous`/`unknown`.
- Given dos preguntas variantes, When se agrupan, Then conservan IDs individuales y comparten `family_id` solo con evidencia.
- Given una solución incluida, When se registra, Then su procedencia y estado de verificación son explícitos.
- Given un diagrama no extraíble, When se procesa, Then la página queda pendiente de revisión visual.
- Given una segunda ejecución, When no cambian hashes, Then no duplica preguntas ni estadísticas.

## Gate

- Aprobador: Sofía
- Decisión: pendiente
