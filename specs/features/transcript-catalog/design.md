# Feature Design — transcript-catalog

- Related spec: `specs/features/transcript-catalog/spec.md`
- Estado: proposed / pendiente de aprobación

## Solución propuesta

Pipeline separado de G1: validar pares → seleccionar canónico por video → parsear cues → validar los bundles Markdown ya preparados y su catálogo → construir índice de localizadores → registrar comparaciones como análisis, no como fuente primaria.

## Flujo de datos

```mermaid
flowchart LR
  O[originales: .es-orig.vtt + .es.vtt] --> V[hash pair validator]
  V --> C[canonical .es-orig.vtt si IDENTICAL]
  C --> P[VTT cue parser]
  P --> MD[transcripts-md/<video_id>.md]
  P --> CAT[video-catalog.json]
  P --> IDX[transcript-topic-index.json]
  IDX --> MAP[topic-source-map.json]
  MAP --> CMP[comparison-by-topic.md]
  V --> AUD[conversion-report.md]
```

## Contratos

Cada registro de `video-catalog.json` contendrá `video_id`, `title`, `original_subtitle_path`, `alias_subtitle_path`, `canonical_subtitle_path`, `sha256`, `language`, `turn`, `class_number`, `metadata_status`, `metadata_evidence`, `markdown_path` y `topic_status`.

Cada fragmento tendrá `video_id`, `source_id`, `cue_index`, `start`, `end`, `bundle`, `classification_status` (`preliminary`, `verified`, `pending_review`) y, si corresponde, tema y subtema. El texto fiel no se duplica en el índice: se conserva en el bundle NotebookLM indicado por `bundle`.

Los pares se relacionarán con `byte_identical_alias_of`; nunca se borrará el alias ni se tratarán videos con IDs distintos como duplicados.

## Metadatos y evidencia

El ID de YouTube se extrae solo del nombre si cumple el patrón explícito de 11 caracteres y se conserva como dato de archivo. Turno, año, clase y comisión se marcan `explicit`, `inferred` o `unknown` con una referencia; no se deducen solo por título salvo que el reporte lo declare como inferencia.

## Archivos reales afectados

| Ruta | Cambio tras aprobación | Motivo |
|---|---|---|
| `scripts/` | nuevo parser/catalogador | conversión reproducible |
| `sources/shared/transcripciones/notebooklm/` | existente, reutilizado | 32 bundles Markdown compatibles con NotebookLM |
| `knowledge-base/normalized/` | nuevos índices | catálogo e índices |
| `reports/transcript-comparison-by-topic.md` | nuevo reporte | comparación auditable |
| `audits/transcript-conversion-report.md` | nuevo reporte | pares, errores y conteos |
| `sources/shared/transcripciones/originales/` | nunca modificar | evidencia primaria |

## Idempotencia

Las salidas usan `video_id` estable y escritura determinista. Los bundles preparados no se regeneran ni eliminan; el validador/indexador puede ejecutarse repetidamente sin duplicar bundles ni índices. El análisis comparativo se versiona como derivado y no reemplaza el texto fuente.

## Estrategia de tests

Fixtures de VTT con múltiples cues, tags, saltos de línea y timestamps; par idéntico; par diferente; pareja faltante; IDs distintos con títulos iguales; metadata unknown; segunda ejecución sin duplicados; y original sin cambios.

## Riesgos

Títulos con Unicode y separadores, cues mal formados, archivos normalizados preexistentes, clasificación temática preliminar y confusión entre 564 VTT del inventario G1 y 188 videos. Todos deben quedar explícitos en el reporte.

## Gate

Este diseño no autoriza generar los seis artefactos de salida. Requiere aprobación explícita de G3/transcript-catalog.
