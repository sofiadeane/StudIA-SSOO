# Especificación — Validación de salidas NotebookLM

Estado: implementada con alcance auxiliar; las salidas siguen siendo no primarias.

## Objetivo

Inventariar los tres reportes Markdown preparados por NotebookLM y resolver únicamente las referencias que puedan enlazarse de forma determinística con fuentes locales y localizadores explícitos. Las afirmaciones no resolubles se conservan como auxiliares y quedan pendientes de revisión humana.

## Entradas

- `reports/notebooklm/raw/*.md`, excluyendo `.DS_Store`.
- `knowledge-base/extracted/source-manifest.json`.
- `knowledge-base/normalized/video-catalog.json`.

## Salidas

- `knowledge-base/normalized/notebooklm-evidence-index.json`.
- `reports/notebooklm-output-validation.md`.

## Reglas

1. No modificar originales ni convertir un reporte NotebookLM en fuente primaria.
2. Un `Video N` se resuelve contra el ordinal del catálogo y conserva timestamp si está presente.
3. Un final con fecha explícita se resuelve contra el PDF local y conserva página física cuando está presente.
4. Las citas numéricas internas, nombres genéricos (`finales.pdf`) y afirmaciones sin localizador quedan `pending_review`.
5. URLs o fuentes externas sin equivalente local quedan `external_only`.
6. IDs y registros se ordenan determinísticamente; la segunda ejecución no duplica entradas.

## Aceptación

- Los tres reportes son inventariados con SHA-256.
- Cada evidencia aceptada incluye `report`, línea, `source_id`, ruta y localizador.
- Se reportan pendientes y errores de resolución.
- Una segunda ejecución produce los mismos índices salvo metadatos de ejecución no semánticos.
