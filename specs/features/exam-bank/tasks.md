# Implementation Tasks — exam-bank

- Related spec: `specs/features/exam-bank/spec.md`
- Related design: `specs/features/exam-bank/design.md`
- Estado: implemented / pendiente de aceptación G2

## Orden de implementación

| ID | Tarea | Requisitos | Dependencias | Criterio de finalización | Estado |
|---|---|---|---|---|---|
| EX-T01 | Reconciliar conteo real, inventario histórico y expectativa 55. | FR-EX-001 | G1 aceptado | 54 representados y discrepancia documentada. | done/open discrepancy |
| EX-T02 | Definir schema, IDs y estados de fecha/solución. | FR-EX-002/004 | EX-T01 | Schema versionado y fixtures. | done |
| EX-T03 | Implementar extracción por página con errores/revisión visual. | FR-EX-002/007 | EX-T02 | 54 PDFs, 111 páginas pendientes visuales, 0 errores de extractor. | done |
| EX-T04 | Implementar segmentación de preguntas y subapartados. | FR-EX-002 | EX-T03 | 368 preguntas heurísticas con página/ordinal. | done/heuristic |
| EX-T05 | Implementar familias, variantes y clasificación. | FR-EX-005 | EX-T04 | Instancias preservadas; familias pendientes de revisión manual. | partial |
| EX-T06 | Implementar estadísticas determinísticas. | FR-EX-006 | EX-T04/05 | Estadísticas reproducibles y no predictivas. | done |
| EX-T07 | Ejecutar tests de hash, conteos, páginas, idempotencia y visual. | NFR-EX-001..004 | EX-T03..06 | Tests pasan y originales intactos. | done |
| EX-T08 | Aceptar G2. | todos | EX-T07 | Aprobación explícita. | pending |

## Validación

- [ ] 54 PDFs presentes y reconciliados.
- [ ] Fecha ambigua preservada.
- [ ] Cada pregunta apunta a página.
- [ ] Diagrama/tabla pendiente de visual cuando corresponde.
- [ ] Soluciones separadas y verificadas.
- [ ] Estadísticas regenerables.
- [ ] Segunda ejecución idempotente.

## Gate de aceptación

Detenerse después de esta propuesta hasta aprobación explícita.
