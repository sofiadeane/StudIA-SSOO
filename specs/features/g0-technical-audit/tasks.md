# Implementation Tasks — g0-technical-audit

- Related spec: `specs/features/g0-technical-audit/spec.md`
- Related design: `specs/features/g0-technical-audit/design.md`
- Estado: proposed / pendiente de aprobación

## Orden de implementación

| ID | Tarea | Requisitos | Dependencias | Criterio de finalización | Estado |
|---|---|---|---|---|---|
| G0-T01 | Inspeccionar estructura, documentación y rutas reales. | FR-G0-001 | ninguna | Evidencia de rutas guardada. | done |
| G0-T02 | Auditar contratos de curso, UI y features. | FR-G0-002 | G0-T01 | Mapeo a archivos reales. | done |
| G0-T03 | Auditar persistencia local/servidor/portable. | FR-G0-003 | G0-T02 | Flujo y límites documentados. | done |
| G0-T04 | Ejecutar lint, tests y build. | FR-G0-004 | G0-T01 | Resultados y bloqueos registrados. | done/blocked by environment |
| G0-T05 | Preparar propuesta de integración y riesgos. | FR-G0-005 | G0-T02/03 | Diseño sin cambios de código. | done |
| G0-T06 | Revisar y aprobar G0. | todos | G0-T01..05 | Aprobación explícita de Sofía. | pending |

## Validación

- [x] Inspección de archivos y documentación.
- [x] Mapeo de arquitectura y persistencia.
- [x] Lint ejecutado.
- [x] Tests ejecutados exitosamente en entorno con permisos: 4 archivos, 40 tests.
- [x] Build ejecutado exitosamente en entorno con permisos.
- [x] Build portable ejecutado exitosamente.
- [x] Lint ejecutado; warnings preexistentes documentados.
- [ ] Aprobación G0.

## Gate de aceptación

Detenerse aquí hasta que Sofía apruebe el paquete G0 y confirme que se puede avanzar al siguiente prompt/gate.
