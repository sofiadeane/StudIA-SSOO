# PROMPT 03 — Banco histórico de finales y patrones (G2)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Convertir el banco histórico 2017–2026 en registros normalizados por examen y por pregunta, sin perder documentos ni variantes.

## Discrepancia conocida

El inventario compartido por la usuaria mostraba 53 PDFs identificables, aunque la expectativa informada es 55 finales. Recontar archivos reales excluyendo `.DS_Store`, revisar nombres/fechas, identificar posibles archivos no copiados y presentar discrepancia. No completar dos registros inventados ni declarar la cobertura completa hasta resolverla.

## Specify / Design / Tasks

Crear `specs/features/exam-bank/{spec,design,tasks}.md`. Incluir esquema de extracción y tratamiento visual. Proponer primero y detenerse para aprobación.

## Requisitos

- Un registro por PDF/examen.
- Una entidad por pregunta/consigna, incluyendo subapartados cuando sea útil.
- Conservar texto original, número, sección, página física, fecha original y fuente.
- Fecha normalizada solo si se confirma en documento o metadatos confiables. Nombres ambiguos (por ejemplo, fechas mal formateadas) quedan pendientes.
- Clasificar temas, subtemas, skills, prerrequisitos, tipo de ejercicio y nivel de integración.
- Identificar arquetipos y variantes con `family_id`, sin eliminar ni fusionar preguntas.
- Distinguir repetición literal, variante con parámetros distintos, misma habilidad y problema integrador.
- Separar consigna, resolución incluida, procedencia de resolución y estado de verificación.
- Inspeccionar página visual cuando un diagrama, Gantt, tabla, grafo o disposición sea relevante y la extracción no alcance.
- Las soluciones no son automáticamente correctas: verificar de manera independiente y registrar discrepancias.

## Estadísticas determinísticas

Calcular con scripts desde los registros normalizados:
- cantidad de exámenes por año/período;
- cantidad de preguntas por tema;
- cantidad de exámenes que incluyen el tema;
- frecuencia por sección;
- familias/arquetipos y variantes;
- tendencias por período;
- combinaciones de temas.

Mostrar cobertura y datos faltantes. No inferir probabilidad del próximo examen.

## Salidas

- `knowledge-base/exams/exams.json`
- `knowledge-base/exams/questions.jsonl`
- `knowledge-base/exams/exercise-archetypes.json`
- `knowledge-base/exams/question-topic-index.json`
- `knowledge-base/exams/exam-statistics.json`
- `reports/exam-bank-analysis.md`
- `audits/exam-extraction-audit.md`
- `audits/exam-count-reconciliation.md`

## Aceptación

Todos los PDFs encontrados están representados o tienen excepción documentada. Los conteos se reproducen con script. Cada pregunta tiene fuente y página. La discrepancia 53/55 queda resuelta o explícitamente abierta.
