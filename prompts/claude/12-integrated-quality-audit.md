# PROMPT 12 — Auditoría integrada del curso (G8)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Auditar el curso y la app como un equipo independiente del equipo que generó el contenido.

## Revisores

1. Académico: exactitud, terminología, supuestos y alineación con cátedra.
2. Cobertura: programa vs taxonomía vs módulos vs actividades.
3. Fuentes: cada afirmación/solución tiene evidencia localizable; hashes y source IDs resuelven.
4. Exámenes: consignas y variantes preservadas, familias correctas, estadísticas reproducibles.
5. Pedagogía: recuperación activa, variedad, espaciamiento, interleaving, ejemplos y fading.
6. Anti-cue: pistas formales/semánticas, distractores, posiciones y ambigüedad.
7. Técnico: tests, build, portable, persistencia, aislamiento de perfiles y regresiones.
8. UX/accessibility: legibilidad, navegación, carga visual, móvil y sostenibilidad de sesiones.

## Reglas

- No revisar solo contenido generado por el mismo agente que lo escribió.
- Asignar alcance y archivos/fuentes concretos a cada revisor.
- Cada hallazgo debe tener severidad, evidencia, ruta, requisito afectado y recomendación.
- No aprobar por ausencia de errores detectados si la cobertura está incompleta.
- No convertir confianza subjetiva en porcentaje sin método.

## Salidas

- `audits/final-academic-audit.md`
- `audits/final-coverage-audit.md`
- `audits/final-pedagogical-audit.md`
- `audits/final-anti-cue-audit.md`
- `audits/final-technical-audit.md`
- `reports/release-readiness.md`

No corregir hallazgos automáticamente sin registrar el cambio y ejecutar nuevamente las pruebas afectadas.
