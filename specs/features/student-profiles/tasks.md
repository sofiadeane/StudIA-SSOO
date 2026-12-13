# Tareas — Perfiles independientes y diagnóstico comparativo (G4)

Estado: propuesta — pendiente de aprobación.

## SDD

1. Specify — completo.
2. Design — completo.
3. Tasks — completo.
4. Approval gate G4 — pendiente.
5. Implement — bloqueado hasta aprobación.
6. Verify/Accept — posteriores.

## Perfil y persistencia

- [ ] SP-T01 (FR-SP-001, NFR-SP-001): definir schema versionado de `StudentProfile` y claves namespaced.
- [ ] SP-T02 (FR-SP-002, NFR-SP-002): implementar selector y repository scoped sin mezclar estados.
- [ ] SP-T03 (NFR-SP-003/004): migrar o aislar la clave actual `studia:curso:v2` con comportamiento seguro.
- [ ] SP-T04 (FR-SP-008): generar recomendaciones privadas desde competencias y diagnóstico.
- [ ] SP-T05 (NFR-SP-002): revisar scope en hitos, servidor local, reset y exportación.

## Crosswalk y diagnóstico

- [ ] SP-T06 (FR-SP-003/004, ACAD-SP-002/003): completar el crosswalk solo cuando Agus aporte fuentes.
- [ ] SP-T07 (FR-SP-005, ACAD-SP-001): seleccionar seis ítems diagnósticos trazables a G3.
- [ ] SP-T08 (FR-SP-006, PED-SP-001): implementar flujo sin solución antes del intento.
- [ ] SP-T09 (FR-SP-007, PED-SP-002): registrar intentos, pistas e independencia en el perfil activo.
- [ ] SP-T10 (PED-SP-003): mostrar resultado accionable sin convertirlo en simulacro largo.

## Tests y aceptación

- [ ] SP-T11: testear aislamiento entre Sofía y Agus en almacenamiento y repositorio.
- [ ] SP-T12: testear migración, reset, abandono y perfil desconocido.
- [ ] SP-T13: testear cobertura, criterios y anti-cue del diagnóstico.
- [ ] SP-T14: verificar que el ZIP no contenga progreso ni datos privados.
- [ ] SP-T15: revisión humana y aceptación G4 antes de implementar.

## Gate de aprobación

No implementar hasta aprobar el paquete y confirmar: (a) selector con ambos perfiles o una copia por estudiante, (b) uso opcional del servidor local existente, y (c) selección de la batería diagnóstica.
