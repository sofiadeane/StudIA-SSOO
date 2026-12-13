# Two-student model — Sofía y Agus

## Principio

Un curso común, dos recorridos privados. No duplicar contenido académico para personalizar el orden, ritmo o énfasis.

## Sofía

- Cursó la materia en la facultad objetivo.
- Ruta inicial: repaso y recuperación.
- Diagnóstico obligatorio: no asumir que recuerda ni domina todo.
- Priorizar lagunas, misconceptions, algoritmos y ejercicios que requieran práctica.

## Agus

- Cursó Sistemas Operativos en otra facultad.
- Ruta inicial: alineación curricular y diagnóstico de equivalencias.
- Sus fuentes se incorporan en la copia personal de Agus.
- No asumir que empieza desde cero ni que todo lo visto en su facultad es equivalente.

## Dimensiones de comparación

1. Cobertura: tema presente/ausente.
2. Profundidad: nivel de detalle y formalidad.
3. Terminología: nombres, símbolos, convenciones.
4. Procedimientos: algoritmos, pasos, supuestos.
5. Evaluación: dificultad y tareas exigidas.
6. Solapamientos y diferencias: evidencia directa y ubicación en ambas fuentes.

Estados de equivalencia:
- `equivalent`
- `partially_equivalent`
- `different_depth`
- `terminology_mismatch`
- `not_covered_in_source`
- `conflicting`
- `unknown`

No usar `not_covered_in_source` como prueba de que la estudiante no conoce el concepto; se verifica con diagnóstico.

## Diagnóstico inicial

Crear un diagnóstico corto y variado que mida conceptos y procedimientos sin convertirse en un simulacro completo. Debe incluir:
- reconocimiento/interpretación;
- recuperación breve;
- diagramas/estructuras;
- procedimiento pequeño;
- detección de error;
- transferencia acotada.

Evitar preguntas cuya respuesta se deduzca por pistas de formulación. No mostrar soluciones hasta que la estudiante responda.

## Independencia local

- Cada instalación inicia con un `studentId` propio.
- El progreso se guarda localmente según el mecanismo existente de StudIA.
- No hay sincronización ni mezcla de perfiles.
- El contenido común no cambia por el progreso.
- El ZIP de Agus no contiene el progreso de Sofía.

## Intercambio posterior opcional

Desafíos exportables/importables pueden diseñarse como feature separada con schema versionado. No agregar backend ni comunicación remota.
