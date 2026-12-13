# PROMPT 01 — Inventario e ingestión de fuentes (G1)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Diseñar y luego implementar un pipeline local, reproducible e idempotente para inventariar y extraer fuentes académicas sin destruir originales.

## Insumos

- `sources/shared/`
- `sources/personal/`
- `sources/referencia/`
- `sources/shared/transcripciones/originales/`
- `sources/shared/transcripciones/normalizadas/`
- `audits/`

## Primero: inspección

1. Verificar qué carpetas y archivos existen realmente.
2. Excluir `.DS_Store` y archivos de sistema del corpus, sin borrarlos necesariamente.
3. Revisar `source-inventory.txt`, `source-checksums.sha256` y cualquier reporte ya creado.
4. No volver a procesar archivos cuyo SHA-256 no cambió.

## Requisitos

- source manifest con `source_id`, ruta relativa, nombre original, formato, tamaño, SHA-256, procedencia, estado de extracción y metadatos explícitos.
- IDs determinísticos y estables.
- Separar originales, extraídos, normalizados y curados.
- PDF: extraer por página; preservar página física, encabezados, tablas y segmentación entre consigna/resolución cuando sea posible.
- PPTX/DOCX: extraer por diapositiva/sección manteniendo localizadores.
- VTT/SRT: preservar timestamps y archivo original.
- Registrar errores, páginas que requieren inspección visual y extracción parcial.
- Idempotencia: segunda ejecución no duplica ni sobrescribe material curado.
- Hashes y manifest permiten detectar cambios.

## SDD obligatorio

Crear `specs/features/source-ingestion/{spec,design,tasks}.md`. Primero solo proponer. Tras aprobación, implementar scripts, tests y reportes.

## Tests mínimos

- ID estable tras segunda ejecución.
- Hash correcto.
- Original sin cambios.
- Conteo de archivos de entrada/salida.
- Localizadores de página/diapositiva/timestamp.
- Manejo de PDFs con extracción parcial.
- Reejecución idempotente.

## Salidas

- `knowledge-base/extracted/source-manifest.json`
- `audits/source-inventory.csv`
- `audits/source-extraction-report.md`
- Lista de errores y revisión visual pendiente.

Detenete en el gate de aprobación antes de implementar.
