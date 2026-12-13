# PROMPT 04 — Comparación de facultades y equivalencias para Agus

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Estado inicial

Agus cursó Sistemas Operativos en otra facultad, pero su cobertura, nivel, profundidad y terminología no están determinados. Sus materiales pueden no estar todavía en `sources/personal/agus/`.

## Objetivo

Diseñar un crosswalk de su formación contra el currículum objetivo de la cátedra del final. No diagnosticar su dominio solo leyendo apuntes.

## Specify / Design / Tasks

Crear `specs/features/faculty-crosswalk/{spec,design,tasks}.md`. Si todavía faltan fuentes de Agus, crear una plantilla y dejar el análisis real bloqueado, no fabricar resultados.

## Dimensiones

- Cobertura de tema/subtema.
- Profundidad y nivel de formalidad.
- Terminología y notación.
- Algoritmos/procedimientos y supuestos.
- Tipos de ejercicios realizados.
- Formato y dificultad de evaluación.
- Solapamientos, diferencias y contradicciones.

## Estados permitidos

`equivalent`, `partially_equivalent`, `different_depth`, `terminology_mismatch`, `not_covered_in_source`, `conflicting`, `unknown`.

`not_covered_in_source` no significa que Agus no lo sepa. La competencia real se estima mediante diagnóstico.

## Salidas

- `knowledge-base/learning/faculty-crosswalk-template.json`
- `reports/agus-faculty-crosswalk.md` cuando existan fuentes
- Lista de documentos faltantes / preguntas abiertas

## Restricciones

No alterar contenido compartido ni el perfil de Sofía. No suponer que Agus empieza desde cero. No completar huecos con conocimiento externo no etiquetado.
