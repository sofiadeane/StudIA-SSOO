# Diseño — Taxonomía, mapa curricular y prioridades (G3)

Estado: implementado — pendiente de aceptación humana G3.

## Solución propuesta

Construir un pipeline de lectura determinística que tome el programa PDF y los derivados G1–G2/G3, normalice temas a IDs `topic-<unidad>-<slug>`, y produzca cinco artefactos auditables. La taxonomía será una estructura jerárquica; la cobertura y las prioridades serán tablas planas para revisión; el grafo de prerrequisitos será Mermaid y repetirá los IDs del JSON.

## Fuentes y autoridad

1. `source-manifest.json` + extracción del programa: alcance obligatorio y localizador de páginas.
2. Materiales y transcripciones: terminología, tratamiento y ejemplos, con `source_id`/timestamp.
3. Banco de finales: formatos, habilidades y recurrencia observada, marcada como heurística hasta revisión.
4. Reportes NotebookLM: navegación auxiliar únicamente; solo se usan referencias del índice de evidencia cuando enlazan una fuente local.

## Modelo propuesto

```text
CurriculumMap
├── units[]: Unit
│   ├── topics[]: Topic
│   │   ├── concepts[]
│   │   ├── prerequisite_topic_ids[]
│   │   ├── integrating_topic_ids[]
│   │   └── evidence[]: EvidenceRef
│   └── program_evidence[]
├── conflicts[]
└── assumptions[]
```

Cada `Topic` conserva `coverage_status` (`covered`, `partial`, `pending_review`, `missing_evidence`) y cada evidencia conserva estado de provenance según `specs/02-source-of-truth-and-provenance.md`. La prioridad no es un único score: contiene un objeto con seis dimensiones, cada una con valor cualitativo, justificación y referencias.

## Flujo de datos

```mermaid
flowchart LR
  P[Programa PDF extraído] --> T[Taxonomía de 9 unidades]
  M[Manifest + derivados] --> E[Evidencia trazable]
  V[Catálogo/transcripciones] --> E
  X[Banco histórico] --> R[Recurrencia observada]
  N[Índice NotebookLM] --> E
  T --> C[Matriz de cobertura]
  E --> C
  T --> G[Grafo de prerrequisitos]
  C --> Q[Matriz de prioridades explicable]
  R --> Q
```

## Artefactos y contratos

| Salida | Contrato | Regla |
|---|---|---|
| `knowledge-base/taxonomy/topic-taxonomy.json` | versión, unidades, topics, prerrequisitos, evidencia | IDs y orden estables |
| `reports/course-map.md` | resumen humano y decisiones | no reemplaza el JSON |
| `reports/prerequisite-graph.mmd` | nodos/relaciones con IDs del JSON | solo relaciones justificadas |
| `audits/coverage-matrix.csv` | una fila por tema obligatorio | cobertura independiente de frecuencia |
| `audits/priority-matrix.csv` | una fila por tema y seis dimensiones | sin probabilidad predictiva |
| `audits/source-conflicts.csv` | conflicto, evidencias, estado, pregunta | no resolver silenciosamente |
| `audits/missing-or-uncertain-content.md` | faltantes, extracción parcial y pendientes | incluye revisión visual |
```

## Integridad y privacidad

El pipeline solo lee `sources/` y derivados; escribe en `knowledge-base/`, `reports/` y `audits/`. No contiene perfiles ni progreso de estudiantes. Las salidas comunes serán aptas para una futura distribución a Agus, sujeto a revisión de derechos.

## Casos límite

- Unidad oficial sin coincidencia en índices: `program_required`, `evidence_status=missing_evidence`.
- PDF parcial o tabla no extraída: `pending_visual_check`, nunca completar por inferencia.
- Video con turno desconocido: conservar `null`; no inferirlo por título.
- Pregunta con múltiples temas: mantener relaciones múltiples y evitar doble conteo oculto.
- Reporte NotebookLM con cita interna no resoluble: conservar como pendiente, sin promoción.

## Decisiones descartadas

- Un score único de prioridad: oculta dimensiones y confunde cobertura con recurrencia.
- Taxonomía derivada solo de términos de transcripciones: omite unidades oficiales con baja presencia léxica.
- Crear módulos durante G3: viola el gate humano y mezcla diseño curricular con implementación pedagógica.

## Gate

La aprobación explícita de Sofía autorizó generar los siete artefactos. La implementación no modificó `app/` ni `sources/`; la matriz fue verificada contra el programa y queda pendiente de aceptación semántica del mapa.
