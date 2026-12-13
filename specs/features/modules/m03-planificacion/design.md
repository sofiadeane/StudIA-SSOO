# Diseño — Módulo piloto M03: Planificación (G6)

Estado: implementado — pendiente de aceptación humana G6.

## Estructura propuesta

| Lección | Propósito | Operaciones principales |
|---|---|---|
| M03-L01 Modelo de decisión | problema, niveles, métricas y supuestos | evocar, relacionar, clasificar |
| M03-L02 No apropiativos | FCFS, SPF/SPN y prioridad | interpretar, ordenar, calcular |
| M03-L03 Apropiativos | RR, VRR, SRT y HRRN | predecir, trazar, comparar |
| M03-L04 Integración | E/S, empates, cambio de contexto y multiprocesador | detectar error, justificar, transferir |

Cada lección tendrá una vista de mapa, explicación breve, ejemplo trabajado, práctica guiada y fading. El diagnóstico inicial tendrá entre 4 y 6 ejercicios variados; el módulo no será una colección de microdefiniciones.

## Conceptos y relaciones

```text
procesos/estados → ráfagas y llegadas → niveles/criterios
                                      ├→ no apropiativos
                                      ├→ apropiativos
                                      └→ métricas y comparación
no apropiativos + apropiativos + E/S → trazas integradoras
```

Concept IDs piloto: `m03-c01` modelo de planificación, `m03-c02` métricas, `m03-c03` no apropiativos, `m03-c04` apropiativos, `m03-c05` trazas y `m03-c06` transferencia.

## Actividades y fading

- Recuperación breve de criterios y definiciones.
- Clasificación de escenarios por algoritmo.
- Ordenamiento de eventos de una traza.
- Completar una tabla Gantt parcialmente resuelta.
- Calcular una métrica con datos pequeños.
- Detectar el primer error en una traza, sin mostrar la corrección antes del intento.
- Comparar dos políticas con una misma entrada.
- Transferir a quantum, llegadas o ráfagas diferentes.

La secuencia de ayuda es pregunta metacognitiva → pista conceptual → pista procedimental → ejemplo análogo → solución original. Los ejemplos análogos deben cambiar parámetros y no reutilizar una pregunta de final como solución encubierta.

## Interleaving y repaso

Tras completar fundamentos de dos familias, se alternan trazas de FCFS/SPF/RR/SRT con parámetros distintos y se pide elegir método antes de calcular. Las sesiones de repaso priorizan errores de métricas, supuestos no declarados y diferencias entre apropiativo/no apropiativo.

## Diferencias Sofía/Agus

La lección y sus fuentes son idénticas. Sofía inicia con diagnóstico de recuperación; Agus con el mismo diagnóstico contra el currículum objetivo y modo intensivo de 9 días. La diferencia está en orden, carga y recomendaciones privadas, no en una copia de contenido.

## Mapeo a StudIA

- `Module` en `app/src/course/modules/m03-planificacion.ts`.
- `Concept[]`, `Lesson[]`, `Exercise[]`, `SourceRef[]` según `app/src/course/model.ts`.
- Registro automático vía `app/src/course/index.ts`.
- Cobertura en `app/src/course/coverage.ts` y plan solo después de aceptar el piloto.
- Tests de integridad y render existentes más fixtures del módulo.

## Riesgos

- Variantes de finales con supuestos ambiguos: marcar el supuesto y no fabricar una única convención.
- Tablas/diagramas de PDF con extracción parcial: revisión visual antes de usarlos.
- Conteos heurísticos de banco/transcripciones: no presentar como validación semántica.
- Carga excesiva en nueve días: el plan posterior debe limitar bloques y alternar demanda.

## Gate

La aprobación explícita autorizó crear `m03-planificacion.ts`. El piloto está implementado y verificado; requiere aceptación humana antes de producir el resto del curso.
