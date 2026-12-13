# Tareas — Taxonomía, mapa curricular y prioridades (G3)

Estado: propuesta — pendiente de aprobación.

## Orden SDD

1. Specify: `spec.md` — completo.
2. Design: `design.md` — completo.
3. Tasks: este archivo — completo.
4. Approval gate G3 — pendiente.
5. Implementar pipeline y artefactos — bloqueado hasta aprobación.
6. Verify y Accept — posteriores a implementación.

## Tareas de datos y taxonomía

- [ ] CM-T01 (FR-CM-001, ACAD-CM-001): extraer y congelar el inventario de las 9 unidades del programa con `source_id` y páginas.
- [ ] CM-T02 (FR-CM-001/002): definir slugs e IDs estables para unidades, temas y subtemas; documentar mapping de nombres.
- [ ] CM-T03 (FR-CM-002/003): asociar evidencia de programa, material/video y evaluación, separando autoridad y estado.
- [ ] CM-T04 (FR-CM-004, PED-CM-002): construir prerrequisitos y relaciones integradoras justificadas.

## Tareas de auditoría y salidas

- [ ] CM-T05 (FR-CM-005, NFR-CM-001/004): implementar generación determinística de `topic-taxonomy.json`.
- [ ] CM-T06 (FR-CM-005, ACAD-CM-003): generar `coverage-matrix.csv` sin convertir ausencia de final en ausencia curricular.
- [ ] CM-T07 (FR-CM-005, NFR-CM-003): generar `priority-matrix.csv` con seis dimensiones separadas y justificación.
- [ ] CM-T08 (FR-CM-006): generar `source-conflicts.csv` y `missing-or-uncertain-content.md`.
- [ ] CM-T09 (FR-CM-004): generar `course-map.md` y `prerequisite-graph.mmd` desde los mismos IDs.

## Tareas de tests y verificación

- [ ] CM-T10: testear cobertura de las 9 unidades y detección de tema obligatorio sin evidencia.
- [ ] CM-T11: testear IDs, hashes, orden estable y segunda ejecución sin duplicados.
- [ ] CM-T12: testear que no se modifiquen fuentes originales.
- [ ] CM-T13: auditar que ningún reporte NotebookLM pendiente aparezca como evidencia primaria.
- [ ] CM-T14: revisión humana de conflictos, páginas visuales y prioridades antes de aceptación.

## Gate de aprobación

La implementación queda detenida hasta que Sofía apruebe explícitamente este paquete G3 y confirme el formato de prioridades cualitativas. Después de la aprobación, la aceptación requerirá verificar las siete salidas solicitadas y revisar el mapa completo antes de avanzar a módulos.
