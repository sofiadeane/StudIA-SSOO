# Especificación — Módulo piloto M03: Planificación de procesos y procesadores (G6)

Estado: implementada y verificada — pendiente de aceptación humana G6.
Gate: G6. Este paquete especifica el piloto; no crea aún el módulo en `app/src/course/modules/`.

## Selección y justificación

Se selecciona Planificación (unidad 3 del programa, `topic` G3 `unit-03`) por ser curricularmente fundamental, con algoritmos procedurales, diagramas de Gantt, criterios comparables, prerrequisitos claros y evidencia histórica abundante. Permite probar teoría, cálculo, interpretación, detección de errores, visualización y transferencia sin depender del TP.

No se elige solo por conveniencia técnica: el programa la presenta como logro práctico explícito; el banco observa recurrencia en 35 exámenes y 47 preguntas heurísticas, y las transcripciones contienen señales de explicación, ejemplos y ejercicios. Estos conteos son observacionales, no predictivos.

## Problema y propósito

Una estudiante debe poder elegir y aplicar un algoritmo de planificación según sus supuestos, construir una traza temporal y justificar tiempos y decisiones, distinguiendo planificación no apropiativa, apropiativa, Round Robin y variantes.

## Alcance

- Niveles de planificación, política/mecanismo y criterios.
- FCFS, SPF/SPN, prioridad, RR, VRR, SRT, HRRN y colas multinivel según el tratamiento disponible.
- Diagramas de Gantt, tiempos de respuesta/espera/retorno y supuestos de empate/cambio de contexto.
- Planificación multiprocesador, afinidad y planificación de hilos como integración acotada.
- Diagnóstico corto, actividades variadas, tutor y repaso según G4.

## Fuera de alcance

- Cubrir toda la unidad de concurrencia, memoria o tiempo real.
- Inferir qué algoritmo aparecerá en el próximo examen.
- Copiar soluciones de finales no verificadas.
- Desarrollo largo en actividades ordinarias; queda para simulacros.

## Objetivos medibles

Al finalizar, la estudiante podrá:

- O1: distinguir niveles, política, mecanismo y criterios de evaluación.
- O2: seleccionar el algoritmo adecuado a partir de política, apropiación, quantum y supuestos.
- O3: construir una traza Gantt y calcular retorno, espera y respuesta.
- O4: predecir el efecto de llegada, bloqueo, empate, cambio de contexto y quantum.
- O5: detectar el primer error de una traza y corregirlo con una justificación breve.
- O6: transferir el procedimiento a una variante con parámetros nuevos.

## Prerrequisitos

- Procesos, estados, ráfagas CPU/E/S y cambio de contexto (`unit-02`).
- Conceptos de hilo para el bloque multiprocesador.
- Operaciones aritméticas con intervalos temporales.

## Mapa de exploración

```text
Qué problema resuelve: decidir quién usa CPU y cuándo.
├── Modelo: niveles, política, mecanismo y métricas
├── Familias: no apropiativos → apropiativos → colas
├── Procedimiento: supuestos → cola → traza → métricas → revisión
└── Transferencia: cambios de parámetros, E/S, empates y multiprocesador
```

## Criterios de dominio

- `introduced`: reconoce familias y vocabulario.
- `practicing`: resuelve trazas guiadas con ayuda decreciente.
- `independent`: resuelve dos trazas de familias diferentes sin ayuda y con métricas correctas.
- `transferable`: resuelve una variante con parámetros o supuestos nuevos.
- `exam_ready`: integra selección, traza, métricas y justificación breve bajo tiempo.

## Evidencia requerida

- Programa oficial: `src-565ee8e5448b0d068e4af256`, PDF páginas 2–3, unidad 3.
- Finales: preguntas y páginas en `knowledge-base/exams/questions.jsonl`, siempre con estado heurístico cuando corresponda.
- Clases: `video-catalog.json` y `transcript-topic-index.json`, con timestamp y clasificación pendiente de revisión semántica.
- Mapa G3: `knowledge-base/taxonomy/topic-taxonomy.json`, topics `unit-03`.

## Aceptación del piloto

- Given los prerrequisitos, When se abre el módulo, Then el mapa y los objetivos son comprensibles antes de la teoría.
- Given una actividad, When se valida, Then tiene operación cognitiva, criterio, fuente y pista graduada.
- Given una traza, When se corrige, Then se distinguen resultado, procedimiento y primer error.
- Given una respuesta asistida, When se calcula dominio, Then no cuenta como independencia plena.
- Given una variante nueva, When se resuelve, Then la estudiante aplica el método y no solo recuerda una traza.
- Given la auditoría de contenido, When una afirmación no tiene evidencia primaria, Then queda pendiente y no se publica como hecho.
