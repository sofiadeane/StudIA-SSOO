# Auditoría técnica G0 — StudIA-Sistemas Operativos

Estado: propuesta pendiente de aprobación  
Fecha: 2026-12-13  
Raíz auditada: `/Users/sofi/Documents/UTN/SSOO/StudIA-SSOO`

## 1. Resumen

La copia real es una app React + TypeScript + Vite con contenido académico tipado y descubrimiento automático de módulos/exámenes. Tiene persistencia local en navegador, repositorio de progreso contra una API local y un build portable de un solo HTML. G0 no modificó código, configuración, documentación preexistente ni fuentes.

## 2. Arquitectura actual real

```mermaid
flowchart TD
  SRC[sources / apuntes / audio] -. evidencia futura .-> COURSE[app/src/course]
  COURSE --> REG[course/index.ts]
  REG --> UI[App + features React]
  UI --> CTX[LearningProvider]
  CTX --> LS[localStorage]
  CTX --> SR[ServerLearningRepository]
  SR --> API[server/progressApi.mjs]
  API --> DATA[data/ local]
  UI --> ROUTER[HashRouter]
  COURSE --> BUILD[Vite build]
  BUILD --> DIST[dist]
  BUILD --> PORT[dist-portable/index.html]
```

## 3. Sistema de módulos y contratos

`app/src/course/model.ts` define `SourceRef`, bloques de lección, `Concept`, `Exercise`, `Lesson`, `Module`, `MockExam`, `Plan` y recorridos. `app/src/course/index.ts` usa `import.meta.glob('./modules/*.ts')` y `import.meta.glob('./exams/*.ts')`, valida formas mínimas, ordena módulos y construye índices para módulos, lecciones, ejercicios y conceptos.

La trazabilidad actual es ligera: `SourceRef` contiene tipo, etiqueta, archivo y anchor; no existe aún un manifest global con SHA-256/source ID. Eso debe resolverse en G1 sin romper el contrato existente.

## 4. Features existentes y reutilizables

Se observaron rutas y componentes para curso, lecciones, práctica, flashcards, ejercicios escritos, diagramas, plan, progreso, exámenes/simulacros, glosario/cobertura y recorridos del TP. La app usa `HashRouter` y carga por ruta con `lazy` en `app/src/app/App.tsx`.

## 5. Preferencias y configuración

`app/src/course/preferences.ts` define profundidad, tipos de ejercicio, review inicial, definiciones formales, recursos, formato, sonidos, speech, revisión y evaluación. `DEFAULT` se expone como preferencias de la materia. La documentación de autores está en `app/docs/curso/GUIA-AUTORES.md`.

## 6. Persistencia y modos

`app/src/learning/LearningContext.tsx` ofrece repositorios local, servidor y memoria. `ServerLearningRepository` combina `localStorage` con `/api/progreso`, maneja estados de sincronización y reintentos pendientes. `app/server/progressApi.mjs` persiste estado/eventos locales y ofrece endpoints de progreso. `app/vite.config.ts` monta la API en dev/preview. `app/vite.portable.config.ts` crea `dist-portable/index.html` inline. `iniciar.command` documenta servidor, dev y portable.

## 7. Sistema de progreso y separación

`LearningState` versión 2 almacena lecciones vistas/terminadas, ejercicios, borradores escritos, módulos, exámenes, sesiones, plan, actividad diaria, objetivo y última ubicación. Se guardan IDs, contadores, puntajes, pistas, fechas y respuestas, no contenido académico. La separación entre curso y progreso está bien encaminada, pero el aislamiento entre Sofía/Agus y la exportación limpia todavía requieren diseño G4/G9.

## 8. Tests, scripts y comandos

Scripts declarados en `app/package.json`: `npm run dev`, `build`, `lint`, `test`, `serve`, `portable`, `sync-tp`. Tests principales: `app/src/course/integrity.test.ts`, `app/src/learning/state.test.ts`, `app/src/course/render.test.tsx` y `app/server/progressApi.test.mjs`.

Resultados de esta auditoría, repetidos con permisos completos:

- `npm run lint`: finalizó con warnings preexistentes, sin error fatal.
- `npm test`: pasó: 4 archivos y 40 tests.
- `npm run build`: pasó.
- `npm run portable`: pasó y generó `app/dist-portable/index.html`.
- El build informa un warning de chunks mayores a 500 kB; no bloquea la compilación, pero queda como riesgo de performance.

La primera ejecución desde el entorno restringido había fallado por `EPERM` al escribir temporales; esa limitación queda resuelta en la verificación local actual.

## 9. Build y distribución

`iniciar.command` comprueba Node >=22.12, instala dependencias si hace falta y ejecuta servidor, dev o portable. El portable requiere `dist-portable/index.html` y la carpeta `sonidos` adyacente según `LEEME.md`. No se observó backend remoto ni login.

## 10. Limitaciones y riesgos

- El modelo de fuente actual no tiene IDs/hash/localizadores normalizados.
- La API local parece orientada a un estado de instalación; no está demostrado el aislamiento multiestudiante.
- El build/test quedó sin validar por permisos del entorno.
- Hay warnings de lint en componentes existentes.
- `.DS_Store` aparece en el árbol histórico, aunque el nuevo `.gitignore` ya los excluye de futuros commits.
- `app/node_modules` existe localmente y no debe entrar en una distribución limpia.

## 11. Plantilla vs copia actual

No se realizó comparación con `/Users/sofi/Documents/UTN/StudIA-Neutral` en esta corrida. No se debe inferir equivalencia con la plantilla.

## 12. Propuesta de integración

G1 debe producir manifest y derivados fuera de `sources/`. G3/G4 deben mapear `source_id` y localizadores al `SourceRef` existente o a una extensión compatible. El contenido común debe permanecer en `app/src/course/` o en el formato que se apruebe; progreso y perfiles deben continuar fuera del contenido común, con repositorios locales independientes. La exportación para Agus debe excluir perfiles, progreso, `data/`, `.git`, `node_modules`, caches y archivos privados.

## 13. Archivos que podrían modificarse después

Solo con specs y aprobación: `app/src/course/model.ts` para referencias enriquecidas; `app/src/course/modules/`, `exams/`, `plan.ts` y `coverage.ts` para contenido; `app/src/learning/` para perfiles/aislamiento; `app/server/` para selección de perfil; scripts de ingestión y packaging; y reportes/knowledge-base para derivados. Ninguno se modificó en G0.

## Decisiones y aprobación

Pendientes: confirmar resultados de tests/build desde Terminal local, definir aislamiento de perfiles, aprobar el contrato de ingestión G1 y decidir si se inspecciona la plantilla.  
**Gate G0:** pendiente de aprobación explícita de Sofía.
