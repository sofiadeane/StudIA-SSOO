# PROMPT 17 — Validar y reconciliar outputs de NotebookLM

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

NotebookLM produjo uno o más informes auxiliares. Contrastá sus afirmaciones y referencias con las fuentes originales locales.

## No hacer

- No aceptar un resumen como fuente primaria.
- No copiar automáticamente respuestas o explicaciones.
- No rellenar localizadores que falten.
- No convertir una inferencia en hecho.

## Hacer

1. Inventariar outputs y versión.
2. Extraer claims, temas y supuestas relaciones.
3. Resolver source IDs y localizadores contra manifest.
4. Verificar cada claim relevante en el fragmento original.
5. Marcar `verified_primary`, `corroborated`, `single_source`, `conflicting`, `pending_review` o `external_only`.
6. Crear reporte de discrepancias entre NotebookLM y fuentes.
7. Incorporar solo datos validados a la base normalizada.

Crear `reports/notebooklm-output-validation.md` y actualizar los índices solo con cambios rastreables. Seguir SDD si la tarea requiere nuevos parsers o esquemas.
