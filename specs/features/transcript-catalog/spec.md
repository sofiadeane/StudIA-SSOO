# Feature Specification — transcript-catalog

- Estado: proposed / pendiente de aprobación
- Owner: Sofía + Codex
- Fecha/versión: 2026-12-13 / G1-G3-v1
- Related requirements: `prompts/claude/02-transcripts-catalog-and-comparison.md`, `specs/MASTERPROMPT.md` §3, §5, §8, `specs/02-source-of-truth-and-provenance.md`.

## Problema

Las transcripciones pertenecen a 188 videos distintos, con pares `.es-orig.vtt`/`.es.vtt` y títulos potencialmente similares. Hace falta catalogarlas por video, preservar timestamps y comparar aportes por tema sin fusionar fuentes ni convertir inferencias en hechos.

## Estado de inspección

La inspección del 2026-12-13 confirmó:

- 376 VTT en `sources/shared/transcripciones/originales/` = 188 pares.
- 188 VTT canónicos ya presentes en `sources/shared/transcripciones/normalizadas/transcripts/`.
- 188 filas en `audits/subtitle-pairs.csv` y 188 filas de datos en `subtitle-manifest.csv`.
- 188/188 pares idénticos byte por byte, sin faltantes, hashes diferentes ni IDs YouTube duplicados.
- El manifiesto de ingestión G1 contabiliza 564 VTT porque incluye originales y normalizados dentro de `sources/`; esta diferencia debe quedar explicada en el reporte.

## Objetivo y resultado observable

Diseñar un catálogo trazable por `video_id`, una conversión fiel VTT→Markdown, índices de fragmentos y un análisis comparativo por tema/turno. La implementación posterior debe mantener ambos originales y usar `.es-orig.vtt` como canónico únicamente cuando la pareja siga siendo idéntica.

## Alcance

### Incluye

- Verificación de pares y hashes.
- Catálogo con título, archivos, SHA-256, idioma, metadatos explícitos y estados de evidencia.
- Un Markdown por video con timestamps y texto fiel.
- Índices por tema con fragmentos localizables.
- Comparación de explicación, profundidad, ejemplos, ejercicios, aclaraciones, errores, variantes y contradicciones.

### No incluye

Fusionar videos, corregir términos técnicos, resumir todo en una transcripción maestra, elegir un video “mejor” globalmente o inferir turno/año/comisión sin evidencia.

## Requisitos funcionales

| ID | Requisito | Prioridad | Evidencia |
|---|---|---:|---|
| FR-TC-001 | Verificar cada par por SHA-256 y registrar faltantes/diferencias. | Must | Prompt 02 §1; auditoría local |
| FR-TC-002 | Mantener un `video_id` independiente por YouTube ID. | Must | Prompt 02 §3 |
| FR-TC-003 | Convertir VTT a Markdown sin perder timestamps ni texto. | Must | Prompt 02 §4 |
| FR-TC-004 | Emitir catálogo e índices con referencias a archivo y localizador. | Must | Prompt 02 §5-6 |
| FR-TC-005 | Comparar contribuciones por concepto sin fusionar fuentes. | Must | Prompt 02 §7-9 |
| FR-TC-006 | Registrar metadatos explícitos frente a inferencias. | Must | `02-source-of-truth-and-provenance.md` |

## Requisitos no funcionales

| ID | Requisito | Criterio verificable |
|---|---|---|
| NFR-TC-001 | No destrucción | Originales y pares permanecen sin cambios. |
| NFR-TC-002 | Determinismo | Mismo VTT y versión producen mismo Markdown lógico e índices ordenados. |
| NFR-TC-003 | Trazabilidad | Cada fragmento tiene `video_id`, timestamp y archivo original/canónico. |
| NFR-TC-004 | Incertidumbre explícita | Turno/clase/tema preliminar se etiqueta como evidencia explícita, inferencia o pendiente. |

## Contratos de salida propuestos

- `sources/shared/transcripciones/normalizadas/transcripts-md/<video_id>.md`
- `knowledge-base/normalized/video-catalog.json`
- `knowledge-base/normalized/transcript-topic-index.json`
- `knowledge-base/normalized/topic-source-map.json`
- `reports/transcript-comparison-by-topic.md`
- `audits/transcript-conversion-report.md`

Los 32 bundles Markdown existentes bajo `sources/shared/transcripciones/notebooklm/` son la representación NotebookLM ya preparada y validada. No se crearán 188 copias individuales redundantes; los índices apuntarán a esos bundles.

## Criterios de aceptación

- Given 188 pares idénticos, When se verifica el corpus, Then se registran 188 pares válidos y 188 IDs únicos.
- Given dos videos con títulos similares, When se catalogan, Then conservan registros y `video_id` separados.
- Given un cue VTT, When se convierte, Then mantiene timestamp inicial/final y texto fiel.
- Given metadatos no explícitos, When se cataloga, Then quedan `unknown`/`inferred` con evidencia, nunca como hechos.
- Given una reejecución sin cambios, When se compara la salida, Then no duplica Markdown ni índices.

## Gate

- Aprobador: Sofía
- Decisión: pendiente
