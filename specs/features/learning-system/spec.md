# Especificación — Contrato pedagógico, tutor y evaluaciones (G4)

Estado: implementada y verificada — pendiente de aceptación humana G4.
Gate: G4. Este prompt solicita diseño; no autoriza cambios en `app/` ni generación de módulos.

## Problema y objetivo

Definir cómo StudIA-SO enseña, practica, evalúa, retroalimenta y programa repasos sobre el mapa curricular G3, manteniendo evidencia de desempeño independiente y evitando pistas involuntarias.

## Usuarios y escenarios

- Sofía recupera conceptos y procedimientos, identifica errores y practica bajo condiciones cercanas al final.
- Agus utilizará el mismo contrato con diagnóstico y recorrido privados; sus equivalencias no se presuponen.
- El sistema debe registrar evidencia local de intentos sin introducir backend ni mezclar perfiles.

## Alcance

- Contrato de objetivos, actividades, criterios de corrección y estados de competencia.
- Repertorio de formatos cognitivos y regla de selección por objetivo.
- Tutor con cinco niveles de ayuda y registro de ayuda.
- Espaciado adaptativo basado en evidencia, con política documentada y ajustable.
- Intercalado posterior a fundamentos y retirada progresiva de ejemplos trabajados.
- Auditoría mecánica y revisión semántica anti-cue.
- Esquema conceptual compatible con `CompetencyState` y `EvidenceRef` existentes.

## Fuera de alcance

- Implementar componentes, módulos, nuevos ejercicios o modificar repositorios de progreso.
- Elegir un algoritmo universal de repetición espaciada sin datos de uso.
- Inferir dominio desde lectura, tiempo en pantalla, rachas o actividades completadas.
- Diagnóstico específico de Sofía/Agus: se definirá en el prompt 07.

## Requisitos funcionales

- FR-LS-001: Cada actividad declara `objective_id`, `cognitive_operation`, `format`, `source_refs` y `correction_criteria`.
- FR-LS-002: El repertorio debe cubrir evocar, completar, ordenar, clasificar, relacionar, interpretar, predecir, calcular, resolver parcialmente, detectar error, comparar, explicar y transferir.
- FR-LS-003: El tutor aplica ordenadamente pregunta metacognitiva, pista conceptual, pista procedimental, ejemplo análogo y solución original.
- FR-LS-004: El resultado registra independencia, nivel de ayuda, intentos, tiempo opcional, errores y transferencia separadamente.
- FR-LS-005: El sistema conserva los estados `not_explored`, `introduced`, `practicing`, `independent`, `transferable` y `exam_ready` por competencia.
- FR-LS-006: El repaso calcula una recomendación explicable usando acierto independiente, dificultad, ayuda, errores, transferencia y tiempo desde el último intento.
- FR-LS-007: El intercalado solo se habilita cuando los prerrequisitos mínimos estén introducidos y haya evidencia de práctica inicial.
- FR-LS-008: Las actividades de simulacro pueden pedir desarrollo largo; las lecciones ordinarias priorizan respuestas breves y operaciones concretas.

## Requisitos no funcionales

- NFR-LS-001: El contrato no requiere red ni IA en tiempo de ejecución.
- NFR-LS-002: Progreso y perfiles permanecen locales y separados del contenido común.
- NFR-LS-003: Las decisiones de espaciado y cambio de estado son auditables y versionadas.
- NFR-LS-004: Las preguntas no dependen de posición fija, longitud o sintaxis de opciones.

## Requisitos académicos y pedagógicos

- ACAD-LS-001: Cada objetivo importante enlaza a la taxonomía G3 y a evidencia de fuente.
- ACAD-LS-002: Las soluciones de finales y resoluciones no verificadas no se usan como verdad automática.
- PED-LS-001: Retrieval practice precede la solución y alterna operaciones cognitivas reales.
- PED-LS-002: Worked examples reducen ayuda gradualmente y usan datos distintos en el ejemplo análogo.
- PED-LS-003: La respuesta asistida no cuenta igual que la independiente para dominio.
- PED-LS-004: El intercalado alterna familias después de adquirir fundamentos y no mezcla al azar.
- PED-LS-005: El anti-cue combina checks mecánicos con revisión semántica independiente.

## Contrato de actividad

Cada actividad debe poder responder:

```text
activity_id, objective_id, competency_id, cognitive_operation,
format, prompt, expected_response, correction_criteria,
source_refs[], prerequisite_competency_ids[], hint_ladder[],
assessment_mode, cue_audit_status
```

## Criterios de aceptación

- Given una actividad, When se valida el contrato, Then tiene objetivo, operación cognitiva, evidencia y criterio de corrección.
- Given un intento con pista, When se actualiza competencia, Then queda registrado como asistido y no equivale a éxito independiente.
- Given una competencia sin fundamentos, When se solicita intercalado, Then se rechaza o se mantiene práctica bloqueada con motivo.
- Given un conjunto de opciones, When se ejecuta la auditoría mecánica, Then se informan longitud, posición, concordancia y términos reveladores.
- Given una actividad ordinaria, When se clasifica el formato, Then no exige desarrollo largo salvo modo simulacro.
- Given una segunda ejecución sin cambios, When se revisa el contrato, Then IDs y reglas permanecen estables.

## Riesgos y decisiones abiertas

- Los tipos concretos de actividades soportados por la app deben confirmarse en G0 antes de mapear este contrato a TypeScript.
- La política inicial de espaciado debe comenzar conservadora y permitir revisión con datos reales; no debe presentarse como óptima.
- La revisión anti-cue semántica requiere una segunda pasada humana/LLM independiente.
