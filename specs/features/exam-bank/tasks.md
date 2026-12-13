# Implementation Tasks — exam-bank

- Related spec: `specs/features/exam-bank/spec.md`
- Related design: `specs/features/exam-bank/design.md`
- Estado: proposed / pendiente de aprobación

## Orden de implementación

| ID | Tarea | Requisitos | Dependencias | Criterio de finalización | Estado |
|---|---|---|---|---|---|
| EX-T01 | Reconciliar conteo real, inventario histórico y expectativa 55. | FR-EX-001 | G1 aceptado | 54 representados y discrepancia documentada. | pending |
| EX-T02 | Definir schema, IDs y estados de fecha/solución. | FR-EX-002/004 | EX-T01 | Schema versionado y fixtures. | pending |
| EX-T03 | Implementar extracción por página con errores/revisión visual. | FR-EX-002/007 | EX-T02 | Cada PDF tiene páginas y estados. | pending |
| EX-T04 | Implementar segmentación de preguntas y subapartados. | FR-EX-002 | EX-T03 | Preguntas con página y ordinal estables. | pending |
| EX-T05 | Implementar familias, variantes y clasificación. | FR-EX-005 | EX-T04 | No se pierden instancias. | pending |
| EX-T06 | Implementar estadísticas determinísticas. | FR-EX-006 | EX-T04/05 | Resultados reproducibles y no predictivos. | pending |
| EX-T07 | Ejecutar tests de hash, conteos, páginas, idempotencia y visual. | NFR-EX-001..004 | EX-T03..06 | Tests pasan y originales intactos. | pending |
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
