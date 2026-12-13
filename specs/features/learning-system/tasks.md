# Tareas — Contrato pedagógico, tutor y evaluaciones (G4)

Estado: implementado/verificado — pendiente de aceptación humana G4.

## SDD

1. Specify — completo.
2. Design — completo.
3. Tasks — completo.
4. Approval gate G4 — aprobado por Sofía.
5. Implement — completo dentro del alcance aprobado.
6. Verify/Accept — verificación completa; aceptación humana pendiente.

## Datos y contratos

- [x] LS-T01 (FR-LS-001, ACAD-LS-001): mapear `objective_id` y `competency_id` a la taxonomía G3.
- [x] LS-T02 (FR-LS-001/004): definir schema versionado de actividad, intento, ayuda y criterio de corrección.
- [x] LS-T03 (FR-LS-005): definir transición de estados y competencias separadas.
- [x] LS-T04 (FR-LS-006, NFR-LS-003): implementar la política inicial de recomendación de repaso y su registro de versión.

## Tutor y evaluación

- [x] LS-T05 (FR-LS-003/004, PED-LS-003): implementar la escalera de ayuda y clasificación independiente/asistida/revelada.
- [x] LS-T06 (FR-LS-002, PED-LS-001/002/004): registrar formatos cognitivos, worked examples, fading e intercalado.
- [x] LS-T07 (FR-LS-008, PED-LS-004): separar actividades ordinarias de simulacros y sus rúbricas.
- [x] LS-T08 (FR-LS-004, PED-LS-005): crear auditoría mecánica anti-cue y protocolo de revisión semántica.

## Integración y privacidad

- [x] LS-T09 (NFR-LS-001/002): mapear el contrato a los repositorios locales reales sin backend ni mezcla de perfiles.
- [x] LS-T10 (NFR-LS-002): verificar que el contenido común no incluya progreso o datos personales.

## Tests y aceptación

- [x] LS-T11: tests de schema, IDs, estados, ayuda y distinción de independencia.
- [x] LS-T12: tests de recomendación explicable e idempotencia.
- [x] LS-T13: tests mecánicos anti-cue y fixtures con warnings intencionales.
- [ ] LS-T14: revisión semántica independiente de actividades antes de publicarlas.
- [ ] LS-T15: revisar y aceptar G4 antes de producir módulos.

## Gate de aprobación

La implementación fue autorizada y verificada. La aceptación requiere revisión semántica independiente y confirmar el contrato antes de producir módulos.
