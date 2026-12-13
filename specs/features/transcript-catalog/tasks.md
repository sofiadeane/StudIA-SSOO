# Implementation Tasks — transcript-catalog

- Related spec: `specs/features/transcript-catalog/spec.md`
- Related design: `specs/features/transcript-catalog/design.md`
- Estado: proposed / pendiente de aprobación

## Orden de implementación

| ID | Tarea | Requisitos | Dependencias | Criterio de finalización | Estado |
|---|---|---|---|---|---|
| TC-T01 | Verificar pares locales por hash y reconciliar manifest históricos. | FR-TC-001 | G1 aceptado | 188/188 idénticos, 0 faltantes/diferentes. | done |
| TC-T02 | Definir parser VTT/SRT y esquema de cue. | FR-TC-002/003 | TC-T01 | Schema revisado y fixtures definidos. | pending |
| TC-T03 | Implementar catálogo por `video_id` y metadatos con evidencia. | FR-TC-002/006 | TC-T02 | 188 registros únicos, sin fusión por título. | pending |
| TC-T04 | Implementar Markdown por video con localizadores. | FR-TC-003 | TC-T03 | 188 Markdown fieles y ordenados. | pending |
| TC-T05 | Implementar índices por fragmento/tema y mapa de fuentes. | FR-TC-004/005 | TC-T04 | Cada fragmento apunta a video/timestamp. | pending |
| TC-T06 | Implementar comparación por contribución y reporte de conversión. | FR-TC-005/006 | TC-T05 | Diferencia hechos, inferencias y pendientes. | pending |
| TC-T07 | Ejecutar tests de pares, localizadores, idempotencia y originales. | NFR-TC-001..004 | TC-T02..06 | Todos los tests pasan. | pending |
| TC-T08 | Revisar y aceptar G3/transcript-catalog. | todos | TC-T07 | Aprobación explícita. | pending |

## Validación

- [ ] 188 pares válidos y hashes actuales.
- [ ] Par diferente y pareja faltante en fixtures.
- [ ] IDs únicos y videos similares separados.
- [ ] Timestamps preservados.
- [ ] Markdown/catalog/index deterministas.
- [ ] Segunda ejecución sin duplicados.
- [ ] Originales sin cambios.
- [ ] Reportes de errores y metadatos inciertos.

## Gate de aceptación

Detenerse después de commitear esta propuesta hasta recibir aprobación explícita.
