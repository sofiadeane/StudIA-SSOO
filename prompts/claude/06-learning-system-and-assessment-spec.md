# PROMPT 06 — Contrato pedagógico, tutor y evaluaciones (G4)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Especificar cómo enseña, evalúa, retroalimenta y repasa StudIA-SO. No implementar aún.

## Specify / Design / Tasks

Crear `specs/features/learning-system/{spec,design,tasks}.md`.

## Estrategias obligatorias

1. Retrieval practice / active recall.
2. Spaced repetition adaptativa.
3. Interleaved practice después de adquirir fundamentos.
4. Worked examples con retirada progresiva de ayuda.

## Diversidad cognitiva

Para cada objetivo importante, seleccionar formatos adecuados entre: evocar, completar, ordenar, clasificar, relacionar, interpretar una tabla/diagrama, predecir, calcular, resolver parcialmente, encontrar el primer error, comparar algoritmos, explicar brevemente y transferir a un escenario nuevo.

No utilizar cambios cosméticos como sustituto de diversidad cognitiva.

## Tutor

Especificar niveles de ayuda: pregunta metacognitiva → pista conceptual → pista procedimental → ejemplo análogo → solución del original (tras intento/solicitud). Registrar nivel de ayuda y distinguir evidencia independiente/ asistida.

## Anti-cue

Definir checks mecánicos y revisión semántica independiente para detectar: respuesta correcta más larga, concordancia, términos reveladores, distribución predecible, distractores absurdos, opción correcta repetidamente en la misma posición, pregunta que reproduce la definición, dependencias entre preguntas que revelan respuestas.

## Respuestas largas

No usar desarrollos largos como formato rutinario. Las justificaciones breves y explicaciones orales pueden comprobar comprensión. Reservar desarrollo extenso, redacción formal y justificaciones completas para simulacros.

## Repetición espaciada

Especificar qué datos se registran, cómo se decide el próximo repaso y cómo se evita que una respuesta con ayuda cuente como dominio independiente. No imponer un algoritmo sin documentar por qué.

## Progreso

Definir estados: `not_explored`, `introduced`, `practicing`, `independent`, `transferable`, `exam_ready`. Separar competencias por unidad. No equiparar lectura con dominio.

## Aceptación

Cada patrón de actividad debe vincularse con un objetivo cognitivo y un criterio de corrección. Debe existir una política de tutor y un protocolo anti-cue antes de implementar.
