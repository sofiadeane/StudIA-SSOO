# Feature Design — faculty-crosswalk

- Related spec: `specs/features/faculty-crosswalk/spec.md`
- Estado: implemented-template / pendiente de fuentes

## Solución propuesta

Mantener un esquema común de filas de comparación y generar una plantilla vacía con preguntas abiertas. Las fuentes de Agus se incorporarán únicamente bajo `sources/personal/agus/`; el pipeline futuro referenciará `source_id` y localizadores sin copiar contenido compartido.

## Esquema de fila

```json
{
  "crosswalk_id": "cw-…",
  "target_topic_id": "…",
  "agus_source_id": null,
  "agus_locator": null,
  "target_evidence": [],
  "dimension": "coverage|depth|terminology|procedure|exercise|assessment|conflict",
  "status": "unknown",
  "observation": null,
  "open_question": "…"
}
```

## Flujo futuro

```mermaid
flowchart LR
  A[sources/personal/agus] --> I[ingest + source_id]
  I --> C[crosswalk rows]
  T[shared target curriculum] --> C
  C --> R[report + diagnostic questions]
  R -. no dominio inferido .-> D[diagnóstico independiente]
```

## Archivos reales afectados

| Ruta | Estado | Motivo |
|---|---|---|
| `knowledge-base/learning/faculty-crosswalk-template.json` | nuevo | plantilla sin resultados inventados |
| `reports/agus-faculty-crosswalk.md` | no crear aún | requiere fuentes |
| `sources/personal/agus/` | vacío, no modificar | entrada futura |
| `specs/features/faculty-crosswalk/*` | nuevo | SDD del gate |

## Privacidad

Los materiales de Agus son personales y no deben mezclarse con el contenido común ni con el perfil/progreso de Sofía. El análisis se mantiene local.

## Riesgos

Confundir ausencia de un tema en una fuente con desconocimiento; sobreinterpretar terminología; comparar profundidades sin ejercicios; incluir datos privados en distribución.

## Gate

No generar crosswalk real ni diagnóstico hasta que existan fuentes y aprobación del diseño correspondiente.
