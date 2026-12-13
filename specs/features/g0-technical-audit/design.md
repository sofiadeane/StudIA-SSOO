# Feature Design — g0-technical-audit

- Related spec: `specs/features/g0-technical-audit/spec.md`
- Estado: proposed / pendiente de aprobación

## Resumen de solución

La auditoría se organiza por capas reales: contenido tipado en `app/src/course/`, UI/features en `app/src/features/`, estado en `app/src/learning/`, API local en `app/server/`, configuración/build en `app/*.config.ts` y scripts raíz. El resultado se escribe como evidencia documental, sin tocar los componentes.

## Arquitectura / flujo observado

```mermaid
flowchart LR
  C[app/src/course<br/>model + modules + exams + plan] --> I[course/index.ts<br/>glob eager + índices]
  I --> U[React UI<br/>app/src/features + app/src/app]
  U --> L[LearningProvider]
  L --> LS[localStorage]
  L --> API[ServerLearningRepository]
  API --> V[Vite middleware /api]
  API --> D[data/ en servidor local]
  U --> P[HashRouter]
  P --> B[build Vite]
  B --> W[dist]
  B --> S[dist-portable/index.html]
```

## Hechos observados

- `app/package.json`: React 19, TypeScript 6, Vite 8, Vitest 3 y scripts `dev`, `build`, `test`, `lint`, `serve`, `portable`.
- `app/src/course/model.ts`: modelo tipado de bloques, módulos, conceptos, ejercicios, exámenes, planes y referencias de fuente.
- `app/src/course/index.ts`: descubrimiento eager mediante `import.meta.glob`, orden por módulo y mapas de módulos/lecciones/ejercicios/conceptos.
- `app/src/learning/state.ts`: estado versión 2; guarda solo IDs, contadores, resultados, fechas, pistas y progreso, no contenido.
- `app/src/learning/LearningContext.tsx`: `LocalStorageLearningRepository`, `ServerLearningRepository` y `MemoryLearningRepository`; fusiona estado local/servidor.
- `app/src/app/App.tsx`: usa `ServerLearningRepository` y `HashRouter`; las rutas cubren módulos, práctica, plan, simulacros, progreso, glosario, cobertura y TP.
- `app/server/progressApi.mjs`: endpoints locales para progreso, eventos y marcado de módulos; escribe estado/eventos en disco.
- `app/vite.config.ts`: integra la API como middleware de Vite/preview.
- `app/vite.portable.config.ts`: genera un único `dist-portable/index.html` con assets inline.
- `iniciar.command`: requiere Node >=22.12, instala dependencias y ofrece servidor, desarrollo o portable.
- `app/src/course/integrity.test.ts`, `app/src/learning/state.test.ts` y `app/src/course/render.test.tsx`: integridad de contenido, reducer/mastery/persistencia y humo de render.

## Resultados de verificación

- `npm run lint`: termina con warnings preexistentes en `Layout.tsx`, `Blocks.tsx`, `ExamPages.tsx`, `LearningContext.tsx`, `primitives.tsx` y `Exercise.tsx`; no se observó error fatal.
- `npm test`: bloqueado por `EPERM` al escribir `app/node_modules/.vite-temp/...`.
- `npm run build`: bloqueado por `EPERM` al escribir `app/node_modules/.tmp/*.tsbuildinfo`.
- El bloqueo es de permisos del entorno, no evidencia suficiente de fallo funcional; repetir en Terminal local.

## Contratos / schemas

El contrato académico existente es `SourceRef` en `app/src/course/model.ts`, con `kind`, `label`, `file` y `anchor`. El estado local es `LearningState` versión 2 en `app/src/learning/state.ts`. La futura ingestión deberá mapear `source_id`/SHA/localizadores a `SourceRef` sin duplicar el modelo ni mezclar progreso.

## Archivos reales afectados

| Ruta | Estado | Próximo uso |
|---|---|---|
| `reports/00-technical-audit.md` | salida G0 | auditoría aprobable |
| `specs/features/g0-technical-audit/*` | salida G0 | contrato y tareas |
| `app/src/course/model.ts` | no modificar en G0 | mapping posterior |
| `app/src/learning/*` | no modificar en G0 | persistencia/perfiles posterior |
| `app/server/*` | no modificar en G0 | aislamiento y export posterior |

## Riesgos y decisiones pendientes

Determinar si el servidor local soportará múltiples perfiles o una sola instalación; definir formato de `SourceRef` enriquecido; confirmar política de `data/`; validar portable sin servidor; decidir cómo versionar contenido común sin incluir progreso; y repetir build/tests desde un shell con permisos de escritura en `node_modules`.

## Gate de aprobación

G0 requiere revisión y aprobación explícita antes de implementar G1 o modificar la app.
