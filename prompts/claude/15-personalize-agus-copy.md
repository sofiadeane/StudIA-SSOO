# PROMPT 15 — Personalizar la copia de Agus (ejecutar en la computadora de Agus)

# Instrucción para Agus

Descomprimí el ZIP en una carpeta propia, abrí Terminal allí y ejecutá `claude`. Antes de modificar archivos, agregá sus apuntes/programa/exámenes de origen a la carpeta personal indicada en el README. Luego pegá el prompt.

# PROMPT PARA CLAUDE CODE

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md`, `specs/06-two-student-model.md` y la documentación de instalación.

Esta es una copia personal de StudIA-Sistemas Operativos. El contenido académico común fue preparado para el examen objetivo. Tu tarea es personalizar MI recorrido sin modificar el contenido común validado.

## Mi contexto

- Nombre: Agus.
- Cursé Sistemas Operativos en otra facultad.
- No asumas que empiezo desde cero.
- No asumas que dominar un tema por haberlo cursado significa que puedo resolver ejercicios de esta cátedra.
- Mis materiales están en `sources/personal/agus/` (verificar rutas reales).

## SDD obligatorio

Primero inspeccioná la copia y mis fuentes. Crear:

- `specs/features/agus-personalization/spec.md`
- `specs/features/agus-personalization/design.md`
- `specs/features/agus-personalization/tasks.md`
- `reports/agus-faculty-crosswalk.md`
- `reports/agus-diagnostic-plan.md`

No implementes ni cambies el recorrido hasta presentar estos artefactos y obtener mi aprobación.

## Comparación

Compará mi programa/apuntes/evaluaciones contra el currículum objetivo en:

1. Cobertura de temas.
2. Profundidad.
3. Terminología/notación.
4. Procedimientos/algoritmos/supuestos.
5. Tipos de ejercicios.
6. Complejidad y nivel de justificación.

Usá estados `equivalent`, `partially_equivalent`, `different_depth`, `terminology_mismatch`, `not_covered_in_source`, `conflicting`, `unknown`.

No infieras desconocimiento por ausencia en apuntes. La competencia se determina con un diagnóstico variado y breve, no con una etiqueta.

## Diagnóstico

Diseñá preguntas de recuperación, interpretación, diagramas/estructuras, procedimientos breves, detección de errores y transferencia. Evitá desarrollos largos al inicio y evitá pistas formales en consignas. No muestres respuestas antes de mi intento.

## Personalización

- Mantener módulos y fuentes comunes intactos.
- Crear mi perfil/progreso local desde cero.
- Adaptar secuencia, nivel de explicación, práctica y repasos según evidencia.
- Permitir que algunos temas pasen a práctica de transferencia si el diagnóstico demuestra dominio.
- Reforzar diferencias de programa y terminología de esta cátedra.
- Registrar incertidumbres y contradicciones.

## Entrega

Al terminar, reportar archivos modificados, tests, contenidos comunes preservados, brechas encontradas y mi plan inicial. Nunca incluir ni importar el progreso de Sofía.
