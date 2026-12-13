# Especificación — Inventario e ingestión de fuentes (G1)

Estado: propuesta — pendiente de aprobación explícita  
Alcance: `sources/shared/`, `sources/personal/`, `sources/referencia/`, `sources/shared/transcripciones/originales/`, `sources/shared/transcripciones/normalizadas/` y `audits/`.

## Estado de inspección

La inspección real del 2026-12-13 confirmó que están disponibles `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md`, las fuentes y las auditorías. Se encontraron 629 archivos bajo `sources/` excluyendo 7 `.DS_Store`, 54 PDFs en `sources/shared/finales/`, 64 PDFs en todas las fuentes, 564 VTT, 188 pares registrados en `audits/subtitle-pairs.csv`, y ningún archivo en `knowledge-base/extracted/`. Los reportes históricos `audits/source-inventory.txt` y `audits/source-checksums.sha256` tienen 446 líneas cada uno e incluyen `.DS_Store`; se conservarán como evidencia histórica y no se tomarán como inventario canónico sin normalización.

## Objetivo

Construir un pipeline local, reproducible e idempotente que inventaríe fuentes académicas y produzca extracciones trazables sin modificar ni eliminar originales, detectando cambios por SHA-256.

## Requisitos funcionales

1. Recorrer únicamente las raíces configuradas y excluir `.DS_Store`, archivos de sistema y artefactos temporales del corpus; la exclusión no implica borrado.
2. Generar un manifiesto con, como mínimo: `source_id`, ruta relativa, nombre original, formato, tamaño, SHA-256, procedencia, estado de extracción, estado de cambio (`new`/`changed`/`unchanged`) y metadatos explícitos.
3. Generar IDs determinísticos y estables a partir de una identidad canónica de fuente, sin depender del orden de recorrido ni de la fecha de ejecución.
4. Mantener físicamente separados originales, extraídos, normalizados y curados. El pipeline no escribe dentro de las raíces originales.
5. Extraer PDF por página, conservando número de página física, encabezados, tablas y, cuando sea detectable, la segmentación consigna/resolución.
6. Extraer PPTX por diapositiva y DOCX por sección o unidad estructural, conservando localizadores.
7. Extraer VTT/SRT conservando timestamps y referencia al archivo original.
8. Registrar errores, extracción parcial y páginas que requieran inspección visual.
9. Reutilizar resultados cuando el SHA-256 no cambió; no reprocesar innecesariamente.
10. Hacer que una segunda ejecución no duplique ni sobrescriba material curado.

## Contratos de salida

- `knowledge-base/extracted/source-manifest.json`: manifiesto versionado y ordenado de forma determinística.
- `audits/source-inventory.csv`: inventario legible tabular, una fila por fuente incluida y estado.
- `audits/source-extraction-report.md`: resumen de ejecución, conteos, cambios, errores, extracción parcial y revisión visual pendiente.
- Artefactos extraídos y normalizados en directorios separados y derivados de `source_id`; el diseño final debe fijar sus rutas antes de implementar.

La primera ejecución de este prompt es solo diseño. No se crearán scripts, manifest ni derivados hasta aprobar explícitamente este paquete G1.

`sources/shared/transcripciones/notebooklm/` es una zona de derivados preparada para NotebookLM; no forma parte del corpus original y queda excluida del descubrimiento G1.

## Invariantes de seguridad y trazabilidad

- Ningún archivo original se modifica, mueve, renombra o elimina.
- Cada salida derivada apunta a un `source_id`, SHA-256 de entrada, herramienta/versión y estado.
- Cambiar el contenido de una fuente produce un nuevo registro/versionado derivado; no se reemplaza material curado existente.
- Las salidas se escriben de manera atómica y con nombres determinísticos.

## Criterios de aceptación

- ID estable después de dos ejecuciones.
- SHA-256 del manifiesto coincide con el cálculo independiente.
- Hash, tamaño y bytes de originales permanecen sin cambios.
- Conteos de entrada y salida son consistentes y auditables.
- PDFs, PPTX, DOCX, VTT y SRT conservan sus localizadores.
- Un PDF con extracción parcial queda marcado, con páginas afectadas y revisión visual pendiente.
- Reejecución sin cambios no duplica ni sobrescribe curados y no reprocesa fuentes sin cambios.

## Fuera de alcance

OCR, curación semántica, traducción, edición de originales, publicación remota y resolución automática de ambigüedades documentales, salvo aprobación posterior.
