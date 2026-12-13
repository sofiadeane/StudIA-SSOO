# Diseño — Contrato pedagógico, tutor y evaluaciones (G4)

Estado: implementado — pendiente de aceptación humana G4.

## Arquitectura lógica

```mermaid
flowchart LR
  T[Taxonomía G3] --> O[Objetivos y competencias]
  O --> A[Actividades con evidencia]
  A --> I[Intento]
  I --> H[Escalera de ayuda]
  I --> E[Evaluación de independencia]
  E --> C[Estado de competencia]
  C --> S[Recomendación de repaso]
  C --> X[Intercalado y transferencia]
  A --> Q[Auditoría anti-cue]
```

El contenido común define objetivos, actividades, fuentes y criterios. El estado de estudiante guarda intentos y dominio por `studentId` en el mecanismo local existente. No se incorporan llamadas remotas ni datos privados al curso.

## Modelo de actividad

El contrato conceptual se serializará en archivos de contenido versionados después de auditar los tipos reales de `app/src`. `objective_id` apunta a un topic o subtema G3; `competency_id` separa comprensión, recuperación, procedimiento, diagnóstico, transferencia e integración. `source_refs` usa `EvidenceRef` y nunca un resumen NotebookLM sin fuente primaria.

### Tabla de formatos

| Operación | Formatos apropiados | Evidencia de corrección |
|---|---|---|
| Evocar/explicar | respuesta breve, oral breve | conceptos clave y relación correcta |
| Completar/ordenar | pasos, estados, diagrama | secuencia y transiciones válidas |
| Clasificar/relacionar | casos, estructuras, algoritmos | regla de clasificación justificada |
| Interpretar/predecir | Gantt, traza, grafo, tabla | estado o consecuencia con localizador |
| Calcular | bloques, tiempos, direcciones | procedimiento, unidades y resultado |
| Detectar error | solución acotada | primer error y corrección |
| Comparar/transferir | dos algoritmos o escenario nuevo | criterio aplicado a datos nuevos |
| Simulacro | desarrollo integrador | rúbrica completa y supuestos explícitos |

## Tutor y ayuda

La escalera es monotónica y queda registrada por intento:

1. `metacognitive_question`: pregunta sobre qué sabe, qué dato falta o qué método elegir.
2. `conceptual_hint`: recuerda relación, definición o invariantes sin resolver.
3. `procedural_hint`: revela el próximo paso o estructura.
4. `analogous_example`: ejemplo resuelto con números/contexto diferentes.
5. `original_solution`: solo después de intento o solicitud permitida; cierra el intento como asistido/revelado.

Un intento puede tener `independent`, `assisted` o `revealed`. La solución vista nunca produce éxito independiente. El tutor debe registrar el nivel máximo usado, no solo que hubo ayuda.

## Estados y transición

```text
not_explored -> introduced -> practicing -> independent -> transferable -> exam_ready
```

Las transiciones requieren evidencia específica: exposición no mueve más allá de `introduced`; práctica asistida puede mantener `practicing`; éxito independiente repetido habilita `independent`; escenario nuevo habilita `transferable`; integración cronometrada y sin ayuda puede habilitar `exam_ready`. Retrocesos por errores recurrentes o falta prolongada de práctica deben ser posibles y explicables.

## Espaciado adaptativo

La primera versión usa una recomendación basada en señales, no una promesa de optimalidad:

- base: dificultad declarada y tiempo desde último intento;
- aumenta urgencia: error independiente, error recurrente, baja transferencia o ayuda alta;
- disminuye urgencia: éxito independiente repetido, transferencia correcta y menor ayuda;
- límites: no programar más carga que la sesión sostenible ni convertir fecha sugerida en obligación.

El registro conserva `lastPracticedAt`, `nextReviewAt`, dificultad, independencia, nivel de ayuda, errores y transferencia. La política y su versión se guardan para poder auditarla y modificarla.

## Intercalado y worked examples

Se enseñan fundamentos de una familia, luego se alternan familias con el mismo prerrequisito para que la estudiante elija el método. No se intercalan temas cuyo prerrequisito aún no está introducido. Los ejemplos pasan de completo a parcial, luego a pista opcional y finalmente a transferencia sin ayuda.

## Anti-cue

El chequeo mecánico revisa longitud, cantidad de palabras, signos, posición de opción, términos repetidos entre consigna y respuesta, concordancia, distractores vacíos y dependencias entre preguntas. La revisión semántica verifica plausibilidad de distractores, correspondencia con misconceptions reales y que la operación cognitiva sea la declarada. La salida debe distinguir `mechanical_pass`, `mechanical_warning`, `semantic_pending` y `semantic_pass`.

## Errores y límites

- Actividad sin fuente o criterio: inválida para publicación.
- Solución no verificada: solo puede usarse como hipótesis marcada.
- Falta de soporte para un formato en la app: registrar gap de integración, no inventar componente.
- Perfil o progreso en contenido común: violación de privacidad y bloqueo de aceptación.

## Gate

La aprobación explícita de Sofía autorizó mapear el contrato a los tipos reales. Se implementaron funciones puras de contrato, tutoría, espaciado y anti-cue, además del registro compatible de niveles de ayuda; no se generaron módulos académicos.
