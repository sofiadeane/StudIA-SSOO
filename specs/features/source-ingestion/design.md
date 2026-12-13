# Diseño — Inventario e ingestión de fuentes (G1)

Estado: propuesta — pendiente de aprobación explícita  
Prerequisito verificado: `MASTERPROMPT`, constitución, fuentes reales y reportes existentes.

## Arquitectura propuesta

Pipeline por etapas, con entradas de solo lectura:

1. **Descubrimiento**: recorre raíces configuradas, aplica exclusiones y ordena rutas por bytes/código estable.
2. **Identidad e inventario**: calcula ruta relativa, tamaño, formato, procedencia y SHA-256; asigna `source_id` determinístico.
3. **Plan de cambios**: compara SHA-256 y versión de extractor contra el manifiesto previo; clasifica `new`, `changed`, `unchanged`, `unsupported` o `error`.
4. **Extracción**: despacha por extensión a extractores PDF, PPTX, DOCX, VTT/SRT y fallback explícito.
5. **Validación**: comprueba localizadores, conteos, referencias de origen y estado parcial.
6. **Publicación atómica**: escribe derivados en áreas separadas y actualiza manifiestos/reportes sin tocar curados existentes.

## Identidad y versionado

`source_id` será una representación estable de la procedencia y ruta relativa canónica; no incluirá timestamps. El SHA-256 identifica el contenido de una versión. El manifiesto deberá conservar `extractor_name`, `extractor_version`, `schema_version`, `observed_at`, `source_sha256` y referencias a artefactos. Si la constitución exige otra identidad, prevalecerá la constitución.

## Forma mínima del manifiesto

Cada entrada contendrá:

```json
{
  "source_id": "…",
  "relative_path": "…",
  "original_name": "…",
  "format": "pdf|pptx|docx|vtt|srt|other",
  "size_bytes": 0,
  "sha256": "…",
  "provenance": "shared|personal|referencia|transcripcion-original|transcripcion-normalizada",
  "extraction_status": "pending|extracted|partial|error|unsupported|unchanged",
  "change_status": "new|changed|unchanged",
  "metadata": {},
  "artifacts": [],
  "errors": [],
  "visual_review": []
}
```

## Localizadores

- PDF: `page_number` físico 1-based por bloque; conservar encabezados/tablas como bloques o marcas estructurales, y registrar páginas sin texto o con advertencias.
- PPTX: `slide_number` 1-based y, si existe, identificador de forma.
- DOCX: número/índice de sección y, si es posible, párrafo o tabla.
- VTT/SRT: `cue_index`, `start`, `end` y texto; mantener referencia al archivo original.

## Idempotencia y no destrucción

El plan de cambios impide procesar fuentes con SHA-256 sin cambios. Los artefactos se escriben con claves determinísticas y modo de creación segura; los curados no se actualizan automáticamente. La publicación debe usar archivos temporales dentro del destino y `rename` atómico. Una ejecución repetida debe producir el mismo contenido lógico y cero duplicados.

## Errores y revisión visual

Los errores se registran por fuente y localizador, con tipo, mensaje, severidad y si la extracción fue parcial. Se marca revisión visual para páginas con texto vacío, caracteres anómalos, tablas degradadas, rotación, imágenes o discrepancias de conteo. La lista se replica en el reporte de auditoría.

## Archivos reales y límites

Las entradas son las carpetas `sources/shared/`, `sources/personal/`, `sources/referencia/`, `sources/shared/transcripciones/originales/` y `sources/shared/transcripciones/normalizadas/`. Las salidas propuestas son `knowledge-base/extracted/`, `knowledge-base/normalized/` y `audits/`; nunca se escribe dentro de `sources/`. `audits/source-inventory.txt`, `audits/source-checksums.sha256` y `audits/subtitle-pairs.csv` son insumos históricos y no se sobrescriben automáticamente.

## Dependencias y decisiones pendientes

- Confirmar rutas reales y estructura prescrita por la constitución.
- Fijar runtime, versiones de librerías y política de dependencias offline.
- Confirmar formato de artefactos extraídos/normalizados.
- Definir si los curados viven dentro o fuera del árbol de derivados.
- Confirmar reglas para enlaces simbólicos, archivos ocultos y formatos no soportados.
- Resolver antes de implementar si la discrepancia histórica de finales (53 reportados previamente frente a 54 PDFs actuales en `sources/shared/finales/`) requiere reconciliación adicional.
