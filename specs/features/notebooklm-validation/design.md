# Diseño — Validación de salidas NotebookLM

El validador usa únicamente Python estándar. Lee el manifest y el catálogo ya generados, recorre los Markdown en orden lexicográfico y emite JSON ordenado más un reporte Markdown. No escribe en `sources/` ni modifica los índices existentes de transcripciones o exámenes.

La resolución es conservadora: `Video N` se considera evidencia local solo cuando el ordinal existe y el timestamp tiene formato reconocible; las fechas de finales se asocian a `Final YYYY-MM-DD.pdf`. Todas las demás citas se contabilizan, pero no se incorporan al índice como evidencia primaria.

Cada registro de evidencia conserva el texto de referencia, la línea de origen, el nombre del reporte, la clasificación (`verified_primary`, `pending_review` o `external_only`) y el localizador físico/temporal.
