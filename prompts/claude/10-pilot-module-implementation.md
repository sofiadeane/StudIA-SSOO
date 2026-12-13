# PROMPT 10 — Implementar módulo piloto aprobado (G6)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Precondición

La especificación, diseño y tareas del módulo piloto están aprobados explícitamente.

## Implementación

1. Reutilizar los componentes reales de StudIA.
2. Mantener tipado estricto y contratos existentes.
3. Separar contenido común de perfil/progreso.
4. Vincular objetivos, actividades y evidencia mediante IDs estables.
5. Implementar mapa de exploración y actividades aprobadas.
6. Implementar feedback y tutor según contrato aprobado.
7. Registrar pistas y desempeño en el perfil local correcto.
8. No cambiar features no relacionadas.

## Validación obligatoria

- Tests de esquema y referencias.
- Tests funcionales de cada actividad.
- Tests de persistencia y aislamiento de perfiles.
- Tests existentes de StudIA.
- Build.
- Modo portable.
- Revisión responsive y accesibilidad básica.
- Auditoría académica y pedagógica.

## Cierre

Actualizar tasks.md, adjuntar salidas de tests, lista de archivos afectados, limitaciones y desviaciones. No continuar con otros módulos hasta que Sofía acepte el piloto.
