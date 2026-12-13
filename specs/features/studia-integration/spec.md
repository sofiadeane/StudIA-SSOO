# Especificación — Integración del curso en StudIA (G5)

Estado: propuesta — pendiente de aprobación explícita.
Gate: G5. Esta fase diseña la integración; no modifica `app/src/course/` ni genera módulos.

## Objetivo

Traducir la taxonomía G3, el contrato pedagógico G4 y los perfiles locales a la arquitectura real de StudIA, reutilizando sus tipos, componentes y repositorios existentes.

## Hallazgos de la auditoría real

- El registro único del curso es `app/src/course/index.ts`, que descubre módulos y simulacros con `import.meta.glob`.
- Los contratos académicos viven en `app/src/course/model.ts`: `Module`, `Lesson`, `Concept`, `Exercise`, `MockExam`, `CoverageEntry`, `SourceRef` y bloques de lección.
- La práctica ya soporta choice, true/false, order, match, classify, spot, written y flashcard.
- La persistencia pasa por `LearningContext`, `LearningState`, `LearningRepository`, `LocalStorageLearningRepository` y `ServerLearningRepository` local.
- El progreso no guarda contenido académico; los módulos comunes no contienen estado de estudiante.
- `coverage.ts` y `plan.ts` aún son placeholders de ejemplo y serán reemplazados solo en fases aprobadas.
- Portable usa `vite.portable.config.ts`; debe empaquetar contenido común sin `app/data/` ni estado local.

## Alcance

- Contrato de mapping entre `topic_id` G3 y `Module`/`Concept`/`Lesson`/`Exercise`.
- Convención de IDs y versionado de contenido.
- Uso de `SourceRef` para localizadores y confianza, sin hacer depender la app de NotebookLM.
- Separación de contenido común, perfiles y progreso local.
- Reglas de inicialización, servidor local, portable y exportación limpia.
- Tests de integridad, cobertura, fuentes, perfiles y no contaminación de contenido.

## Fuera de alcance

- Generar los módulos del curso.
- Reemplazar React, Vite, `app/src/course/`, `preferences.ts` o el sistema de progreso.
- Añadir backend remoto, login, sincronización cloud o IA en runtime.
- Resolver el crosswalk de Agus sin fuentes.

## Requisitos funcionales

- FR-SI-001: Cada topic G3 se mapea a uno o más `Concept` con IDs estables.
- FR-SI-002: Cada módulo declara `prereqModules`, `prereqKnowledge`, `outcomes`, `classes`, `diagnostic`, `lessons` y `exercises`.
- FR-SI-003: Cada afirmación/actividad académica importante conserva `SourceRef` con tipo, archivo y anchor.
- FR-SI-004: El índice `course/index.ts` sigue siendo el único punto de descubrimiento.
- FR-SI-005: El contenido no incluye `studentId`, progreso, eventos ni recomendaciones privadas.
- FR-SI-006: Los repositorios cargan estado con scope `studentId`; el servidor local y fallback browser usan el mismo contrato.
- FR-SI-007: El portable puede iniciar con perfil selector y contenido común sin exigir servidor.
- FR-SI-008: La exportación excluye progreso, perfiles, `app/data`, caches, `.git` y dependencias instaladas.

## Requisitos no funcionales

- NFR-SI-001: IDs determinísticos y `contentSchemaVersion` explícita.
- NFR-SI-002: Las salidas inválidas fallan en tests de integridad antes del build.
- NFR-SI-003: La integración no rompe rutas ni componentes existentes.
- NFR-SI-004: Las fuentes originales permanecen fuera de `app/src/course/` y sin modificaciones.

## Criterios de aceptación

- Given un módulo nuevo, When se importa desde `course/index.ts`, Then los índices de lecciones, ejercicios y conceptos no tienen IDs duplicados.
- Given un ejercicio con fuente, When se inspecciona, Then tiene `conceptIds`, `SourceRef` y criterio de corrección compatible con su tipo.
- Given dos perfiles, When se alterna el selector, Then solo cambia el estado y la recomendación, no los módulos ni las fuentes.
- Given portable sin servidor, When se inicia, Then funciona en modo local y no lee progreso privado del repositorio.
- Given un paquete para Agus, When se inspecciona, Then no contiene progreso de Sofía ni archivos de `app/data`.
- Given una fuente NotebookLM pendiente, When se integra contenido, Then no se usa como `SourceRef` primaria sin evidencia local.

## Decisiones para aprobación

- `contentSchemaVersion` comienza en `1` y cada contenido generado declara `courseVersion`.
- Los IDs de módulos serán `m01`…`m09` alineados con G3; los conceptos y actividades usarán prefijos estables por módulo.
- La batería diagnóstica se guarda como ejercicios comunes; sus resultados permanecen en el perfil activo.
