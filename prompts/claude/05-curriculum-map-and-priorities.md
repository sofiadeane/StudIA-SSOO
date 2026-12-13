# PROMPT 05 — Taxonomía, mapa curricular y prioridades (G3)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Entradas

- Programa oficial y material de cátedra extraídos.
- Catálogo y comparación de transcripciones.
- Banco histórico reconciliado.
- Apuntes y análisis comparativo.
- Reporte de conflictos y faltantes.

## Objetivo

Diseñar el currículum del StudIA. Este es un gate humano: no generar módulos aún.

## Specify / Design / Tasks

Crear `specs/features/curriculum-map/{spec,design,tasks}.md` y entregar los artefactos para revisión.

## Reglas

- El programa determina el alcance.
- Las clases y material docente determinan el tratamiento y terminología objetivo.
- Los finales indican qué formatos y habilidades se evaluaron.
- Cobertura curricular y recurrencia histórica son dimensiones distintas.
- No dejar fuera temas del programa porque no aparezcan en finales.
- Agrupar en unidades conceptuales; dentro, bloques manejables sin microfragmentación.
- Definir prerrequisitos y relaciones entre temas.
- Señalar temas integradores.
- Priorizar usando por separado: importancia curricular, recurrencia histórica, recurrencia reciente, diversidad de arquetipos, complejidad y dependencia de prerrequisitos. No generar puntuaciones opacas ni probabilidad predictiva.

## Salidas

- `knowledge-base/taxonomy/topic-taxonomy.json`
- `reports/course-map.md`
- `reports/prerequisite-graph.mmd`
- `audits/coverage-matrix.csv`
- `audits/priority-matrix.csv`
- `audits/source-conflicts.csv`
- `audits/missing-or-uncertain-content.md`

## Acceptance

- Cada tema obligatorio del programa está representado.
- Cada tema tiene evidencia o estado pendiente.
- Conflictos visibles.
- Dependencias justificadas.
- Cada prioridad explicada, sin predicción.
- Sofía aprueba mapa y cobertura antes de avanzar.
