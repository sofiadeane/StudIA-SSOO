# PROMPT 07 — Perfiles independientes y diagnóstico comparativo (G4)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Diseñar perfiles locales independientes para Sofía y Agus sobre un currículum común.

## Specify / Design / Tasks

Crear `specs/features/student-profiles/{spec,design,tasks}.md`.

## Sofía

Cursó la materia en la facultad objetivo. Necesita recuperar conocimientos y detectar lagunas. No asumir que recuerda todo.

## Agus

Cursó la materia en otra facultad. Su base y cobertura son desconocidas. Necesita crosswalk de facultades y diagnóstico. No asumir que comienza desde cero.

## Diagnóstico inicial

Diseñar evaluación corta, variada y sin apuntes: interpretación, recuperación breve, estructura/diagrama, procedimiento corto, detección de error y transferencia acotada. Evitar desarrollo largo. No mostrar soluciones antes de responder. No formular de modo que la respuesta sea deducible.

## Perfil/progreso

- `studentId` independiente.
- Ruta propia y recomendaciones.
- Registro por competencia.
- Estado de dominio por evidencia.
- Intentos y pistas.
- Historial privado.
- Persistencia local de acuerdo con la arquitectura real.
- Cero sincronización cloud en esta fase.

## Resultado

Una estructura de currículum común y dos perfiles. El contenido académico no se copia ni diverge. Los planes y estados de aprendizaje sí.
