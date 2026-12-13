# PROMPT 02 — Catálogo, normalización y comparación de transcripciones (G1/G3)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Contexto confirmado por la usuaria

- Se descargaron subtítulos de múltiples turnos/comisiones.
- Hay 188 pares `.es-orig.vtt` / `.es.vtt`.
- Un chequeo informó 188 pares idénticos byte por byte, sin pares diferentes ni faltantes.
- La carpeta de originales es `sources/shared/transcripciones/originales/`.
- Se propuso copiar una sola representación a `sources/shared/transcripciones/normalizadas/transcripts/`; comprobar qué se ejecutó realmente.
- Los archivos con distintos YouTube IDs representan videos diferentes aunque expliquen temas similares.

## Objetivo

Crear un documento Markdown por video, un catálogo y un análisis de aportes complementarios por tema/turno. No resumir todo en una transcripción maestra ni fusionar videos distintos.

## Specify / Design / Tasks

Crear `specs/features/transcript-catalog/{spec,design,tasks}.md`. Proponer primero; detenerse hasta aprobación.

## Requisitos

1. Verificar pares por hash; usar `.es-orig.vtt` como archivo canónico solo cuando la pareja exista y sea idéntica. Mantener ambos originales.
2. Si el hash cambió o falta la pareja, marcar excepción; no elegir silenciosamente.
3. Un `video_id` por YouTube ID; no deduplicar por título ni similitud temática.
4. Convertir VTT a Markdown manteniendo timestamps y texto fiel. No corregir términos dudosos.
5. Crear `video-catalog.json` con ID, título, nombre de archivo, hash, path MD, idioma, turno/clase cuando sea explícito, evidencia de metadatos y temas preliminares no verificados.
6. Crear índice de fragmentos por tema con `video_id`, timestamp inicial/final, texto/fragmento fiel y estado de clasificación.
7. Comparar diferentes grabaciones del mismo tema por contribución: explicación conceptual, profundidad, ejemplos, ejercicios, aclaraciones, errores, variantes y posibles contradicciones.
8. No declarar un video “mejor” en general; evaluar aportes a nivel de concepto.
9. Distinguir evidencia explícita de inferencia respecto de turno, año, comisión o clase.
10. No borrar/renombrar originales.

## Salidas

- `sources/shared/transcripciones/normalizadas/transcripts-md/<video_id>.md`
- `knowledge-base/normalized/video-catalog.json`
- `knowledge-base/normalized/transcript-topic-index.json`
- `knowledge-base/normalized/topic-source-map.json`
- `reports/transcript-comparison-by-topic.md`
- `audits/transcript-conversion-report.md`

## Criterios de aceptación

- Cada video de entrada tiene exactamente un Markdown o una excepción documentada.
- No faltan timestamps ni texto por truncamiento.
- Todos los links a los originales resuelven.
- Los videos con ID diferente se conservan por separado.
- Los aportes complementarios pueden rastrearse a timestamp y archivo.
