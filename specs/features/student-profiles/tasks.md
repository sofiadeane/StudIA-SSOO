# Tareas — Perfiles independientes y diagnóstico comparativo (G4)

Estado: implementado/verificado — pendiente de aceptación humana.

## SDD

1. Specify — completo.
2. Design — completo.
3. Tasks — completo.
4. Approval gate G4 — aprobado con selector, servidor local y diagnóstico de seis tipos.
5. Implement — completo dentro del alcance aprobado.
6. Verify/Accept — verificación completa; aceptación humana pendiente.

## Perfil y persistencia

- [x] SP-T01 (FR-SP-001, NFR-SP-001): definir schema versionado de `StudentProfile` y claves namespaced.
- [x] SP-T02 (FR-SP-002, NFR-SP-002): implementar selector y repository scoped sin mezclar estados.
- [x] SP-T03 (NFR-SP-003/004): migrar o aislar la clave actual `studia:curso:v2` con comportamiento seguro.
- [ ] SP-T04 (FR-SP-008): generar recomendaciones privadas desde competencias y diagnóstico. Queda para el plan/diagnóstico posterior.
- [x] SP-T04b (FR-SP-009, ACAD-SP-004): configurar Agus sin fuentes personales en modo intensivo de 9 días, sin crosswalk fabricado.
- [x] SP-T05 (NFR-SP-002): revisar scope en hitos, servidor local, reset y exportación.

## Crosswalk y diagnóstico

- [ ] SP-T06 (FR-SP-003/004, ACAD-SP-002/003): completar el crosswalk solo cuando Agus aporte fuentes.
- [ ] SP-T07 (FR-SP-005, ACAD-SP-001): seleccionar seis ítems diagnósticos trazables a G3.
- [ ] SP-T08 (FR-SP-006, PED-SP-001): implementar flujo sin solución antes del intento.
- [ ] SP-T09 (FR-SP-007, PED-SP-002): registrar intentos, pistas e independencia en el perfil activo.
- [ ] SP-T10 (PED-SP-003): mostrar resultado accionable sin convertirlo en simulacro largo.

## Tests y aceptación

- [x] SP-T11: testear aislamiento entre Sofía y Agus en almacenamiento y repositorio.
- [x] SP-T12: testear migración, reset, abandono y perfil desconocido.
- [ ] SP-T13: testear cobertura, criterios y anti-cue del diagnóstico, cuando existan sus ítems concretos.
- [ ] SP-T14: verificar que el ZIP no contenga progreso ni datos privados, al implementar el empaquetado.
- [ ] SP-T15: revisión humana y aceptación G4 antes de implementar.

## Gate de aprobación

La implementación fue autorizada y verificada. La aceptación requiere revisión final del selector, scopes, migración y límites del crosswalk antes de avanzar.
