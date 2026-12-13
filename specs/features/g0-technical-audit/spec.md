# Feature Specification — g0-technical-audit

- Estado: proposed / pendiente de aprobación
- Owner: Sofía + Codex
- Fecha/versión: 2026-12-13 / G0-v1
- Related requirements: `prompts/claude/00-bootstrap-and-audit.md`, `specs/MASTERPROMPT.md` §2, §6, §7, `specs/03-architecture-and-boundaries.md`.

## Problema

Antes de incorporar fuentes y contenido nuevo hay que conocer la arquitectura real de StudIA, sus contratos de curso, persistencia, modos de ejecución, tests y límites de distribución.

## Objetivo y resultado observable

Entregar una auditoría trazable de la copia real de `StudIA-SSOO`, distinguiendo hechos observados de hipótesis, sin modificar código, configuración, documentación preexistente ni fuentes.

## Alcance

Incluye `app/`, `sources/`, `knowledge-base/`, `audits/`, `specs/`, `reports/`, `scripts/`, `distribution/`, `apuntes/`, `audio/`, `LEEME.md` y `iniciar.command`. Incluye arquitectura, módulos, contratos, features, preferencias, persistencia, tests, build, portable, riesgos y propuesta de integración.

Fuera de alcance: implementar ingestión, modificar la app, generar módulos, migrar datos, corregir warnings o alterar fuentes originales.

## Requisitos funcionales

| ID | Requisito | Prioridad | Evidencia |
|---|---|---:|---|
| FR-G0-001 | Describir arquitectura y flujo real con rutas concretas. | Must | Prompt 00 |
| FR-G0-002 | Documentar contratos de módulos, ejercicios, referencias y progreso. | Must | Prompt 00; `app/src/course/model.ts` |
| FR-G0-003 | Documentar persistencia local, servidor, portable y aislamiento. | Must | `app/src/learning/LearningContext.tsx`; `app/server/`; `iniciar.command` |
| FR-G0-004 | Registrar tests/scripts/build y su resultado verificable. | Must | `app/package.json` |
| FR-G0-005 | Proponer integración futura sin autorizar implementación. | Must | Prompt 00; G0 gate |

## Requisitos no funcionales

| ID | Requisito | Criterio verificable |
|---|---|---|
| NFR-G0-001 | Trazabilidad | Cada observación técnica apunta a una ruta real. |
| NFR-G0-002 | No destrucción | No se modifican fuentes ni archivos preexistentes. |
| NFR-G0-003 | Separación de certeza | Hechos observados, hipótesis y decisiones pendientes aparecen separados. |
| NFR-G0-004 | Compatibilidad | No se propone reescritura ni cambio de framework. |

## Criterios de aceptación

- Given la auditoría, When se revisa cada afirmación, Then tiene ruta o comando de evidencia.
- Given los resultados de tests/build/lint, When se leen, Then se distingue fallo de entorno de fallo funcional.
- Given la propuesta de integración, When se revisa, Then no autoriza cambios de implementación.
- Given el paquete G0, When se entrega, Then contiene `spec.md`, `design.md`, `tasks.md` y `reports/00-technical-audit.md`.

## Gate

- Aprobador: Sofía
- Decisión: pendiente
- No avanzar a G1 ni modificar la app hasta aprobación explícita de G0.
