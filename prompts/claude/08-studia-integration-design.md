# PROMPT 08 — Diseño de integración con StudIA (G5)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Traducir los contratos pedagógicos y académicos a la arquitectura real de la app, sin inventar otro sistema.

## Precondiciones

- `reports/00-technical-audit.md` aprobado.
- Mapa curricular aprobado.
- Contrato pedagógico aprobado.
- Modelo de estudiantes aprobado.

## SDD

Crear `specs/features/studia-integration/{spec,design,tasks}.md`. Esta fase es de diseño y no autoriza implementación.

## Inspeccionar tipos reales

Mapear a los mecanismos ya existentes: módulos, lecciones, flashcards, prácticas, ordenar, relacionar, clasificar, preguntas, diagramas, plan, progreso, referencias, simulacros, preferencias y Pomodoro (solo si existen efectivamente).

## Resolver

- Cómo versionar contenido.
- Cómo asociar IDs de objetivos/competencias y fuentes a actividades.
- Cómo separar curso compartido y progreso local.
- Cómo evitar que una copia personal sobrescriba contenido común.
- Cómo inicializar perfiles limpios.
- Cómo funcionan servidor y portable.
- Cómo exportar una copia sin progreso privado.
- Qué tests deben extenderse.

## Restricciones

No reemplazar `app/src/course/` ni `preferences.ts` sin probar el mapping. No cambiar estética global por gusto. No introducir backend.

## Salida

Diseño aprobado, lista de rutas reales afectadas, contratos de integración, tareas y criterios de aceptación.
