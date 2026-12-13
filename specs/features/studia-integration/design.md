# Diseño — Integración del curso en StudIA (G5)

Estado: propuesta — pendiente de aprobación.

## Mapping de contratos

| Contrato académico/pedagógico | Tipo real | Ubicación |
|---|---|---|
| Unidad G3 | `Module` | `app/src/course/modules/mXX-*.ts` |
| Topic/competencia | `Concept` + `conceptIds` | `app/src/course/model.ts`, módulo |
| Bloque de aprendizaje | `Lesson` + `Block[]` | módulo |
| Actividad | unión `Exercise` | `app/src/course/model.ts` |
| Simulacro | `MockExam` | `app/src/course/exams/*.ts` |
| Cobertura | `CoverageEntry` | `app/src/course/coverage.ts` |
| Plan | `StudyPlan` | `app/src/course/plan.ts` |
| Evidencia | `SourceRef` existente | bloques/conceptos/lessons/exercises |
| Estado privado | `LearningState` | `app/src/learning/` y repositorios |

No se crea un segundo modelo de ejercicios. `pedagogy.ts` valida metadatos pedagógicos complementarios; los ejercicios se mantienen en la unión existente y no incorporan progreso.

## Versionado e IDs

```text
courseVersion: ssoo-2026-g3-v1
contentSchemaVersion: 1
module: m01 ... m09
concept: m01-c01
lesson: m01-l01
exercise: m01-e01
exam: ssoo-mock-01
```

Un cambio de texto que no altera identidad mantiene ID y actualiza fuente/versión; una actividad que cambia objetivo o criterio recibe ID nuevo o migración explícita. Los módulos no se generan dinámicamente desde NotebookLM.

## Flujo de datos

```mermaid
flowchart LR
  K[Knowledge base validada] --> M[Modules / lessons / exercises]
  T[Taxonomía G3] --> M
  P[Perfil activo] --> R[LearningRepository scoped]
  M --> UI[React course UI]
  UI --> R
  R --> L[localStorage]
  R -. opcional .-> S[servidor local /api?studentId]
  M --> X[portable / distribución limpia]
```

El servidor local solo persiste `LearningState` y eventos del perfil; no recibe contenido ni fuentes. La app puede funcionar con `LocalStorageLearningRepository` si `/api` no está disponible.

## SourceRef y trazabilidad

El `SourceRef` actual necesita conservar `kind`, `label`, `file` y `anchor`. Para las salidas G3 se hará mapping:

- PDF oficial/final: `kind: 'examen'` o `bitacora`, `file` relativo y `anchor: 'página N; source_id ...'`.
- Video: `kind: 'teorica'`/`'practica'`, ruta canónica y `anchor: 'YouTube ID; timestamp ...'`.
- Guías y apuntes: `kind: 'apunte'` o `slides`, heading/página y estado de confianza en el texto del bloque.
- NotebookLM: no se usa como `SourceRef` primaria; solo orienta la selección de evidencia local.

## Perfil, portable y exportación

El selector de perfil se inicializa antes de `LearningProvider`. El `repo` recibe `studentId`; el contenido importado por `course/index.ts` es idéntico para ambos. El exportador futuro debe tomar una lista blanca de contenido y configuración pública, nunca copiar el directorio de datos.

El portable se verifica en dos dimensiones: build sin red y ausencia de estado privado en el artefacto. El servidor local se verifica separadamente con dos scopes y no se considera cloud.

## Errores y casos límite

- ID duplicado: fallo de integridad/build.
- `SourceRef` sin anchor para una afirmación importante: warning bloqueante de contenido.
- Módulo fuera del mapa G3: rechazado salvo decisión documentada.
- Perfil no válido: selector vuelve a estado vacío.
- Datos v2 de Sofía: migración explícita a su scope; nunca se copian a Agus.
- Offline: fallback local con indicador visible, sin perder el estado.

## Archivos afectados tras aprobación

- `app/src/course/model.ts`, solo si el mapping requiere campos opcionales compatibles.
- `app/src/course/modules/`, `exams/`, `coverage.ts`, `plan.ts` para contenido futuro.
- `app/src/course/index.ts` para validaciones/versionado, sin cambiar el patrón de descubrimiento.
- `app/src/learning/` y `app/server/progressApi.mjs` para scope ya implementado y futuras migraciones.
- `scripts/` para validadores y empaquetado.
- `specs/`, `audits/`, `reports/`, `knowledge-base/` para evidencia y controles.

## Alternativas descartadas

- Importar JSON en runtime desde `knowledge-base/`: Vite/portable y trazabilidad de tipos serían menos previsibles.
- Reescribir el registro de curso: rompe los índices y tests existentes.
- Guardar perfil dentro de `Module`: mezcla contenido con estado privado.
- Hacer que la app consulte NotebookLM: viola el límite offline y la jerarquía de fuentes.

## Gate

Este diseño no autoriza generar módulos ni modificar los tipos de curso. Requiere aprobación explícita de Sofía antes de implementar integración o contenido.
