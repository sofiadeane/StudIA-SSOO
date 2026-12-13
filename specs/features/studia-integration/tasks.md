# Tareas — Integración del curso en StudIA (G5)

Estado: propuesta — pendiente de aprobación.

## SDD

1. Specify — completo.
2. Design — completo.
3. Tasks — completo.
4. Approval gate G5 — pendiente.
5. Implement — bloqueado hasta aprobación.
6. Verify/Accept — posteriores.

## Contratos y contenido

- [ ] SI-T01 (FR-SI-001/002, NFR-SI-001): implementar `courseVersion`/`contentSchemaVersion` y convenciones de IDs.
- [ ] SI-T02 (FR-SI-003, ACAD-SI-001): mapear `source_id`/localizador a `SourceRef` sin promover NotebookLM.
- [ ] SI-T03 (FR-SI-004, NFR-SI-003): extender integridad de `course/index.ts` sin cambiar el patrón glob.
- [ ] SI-T04 (FR-SI-001/005): producir el primer módulo real solo después de aprobar el piloto G6.

## Perfiles y distribución

- [ ] SI-T05 (FR-SI-006): verificar el repository scoped con servidor local y fallback.
- [ ] SI-T06 (FR-SI-007/008): diseñar y probar exportación limpia y portable sin estado privado.
- [ ] SI-T07 (NFR-SI-004): verificar que `sources/` no se modifique y que las rutas de evidencia sean relativas.

## Tests y auditorías

- [ ] SI-T08: tests de IDs duplicados, referencias rotas, `SourceRef` incompleta y versión de contenido.
- [ ] SI-T09: tests de aislamiento de contenido común frente a perfiles.
- [ ] SI-T10: build normal y portable; inspección del artefacto sin `app/data`/progreso.
- [ ] SI-T11: auditoría manual de una lección, una actividad, un simulacro y una entrada de cobertura.
- [ ] SI-T12: aceptación G5 antes de diseñar/implementar el piloto G6.

## Gate de aprobación

No implementar hasta aprobar el diseño y confirmar que G6 será un piloto de un solo módulo antes de producir el resto del curso.
