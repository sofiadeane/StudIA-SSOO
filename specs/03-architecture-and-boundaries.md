# Architecture & Boundaries — propuesta inicial a confirmar por auditoría

## Principio

La arquitectura concreta de StudIA se descubre en G0. Este documento expresa los límites del producto, no autoriza una reescritura.

## Capas lógicas

1. **Sources:** originales inmutables y metadatos.
2. **Ingestion:** extracción reproducible, normalización, hashes y reports.
3. **Knowledge base:** taxonomía, conceptos, afirmaciones, preguntas, arquetipos, fuentes y conflictos.
4. **Learning design:** objetivos, bloques, actividades, evaluaciones, estrategias de feedback y espaciado.
5. **Course content:** módulos StudIA en el formato que la app realmente utiliza.
6. **Student state:** perfiles, diagnóstico, dominio, plan e historial local por instalación.
7. **UI/features:** reutilizar componentes reales de StudIA (lecciones, práctica, diagramas, progreso, Pomodoro, simulacro, material de referencia, etc.).
8. **Distribution:** copia limpia con contenido común, sin perfil/progreso privado.

## Límites

- La app no debe depender de NotebookLM para funcionar.
- Los archivos estructurados locales son la fuente de verdad de la base curada.
- No se requieren llamadas de IA en tiempo de ejecución para la primera versión, salvo que la app ya ofrezca una integración explícita y se apruebe.
- El contenido compartido no contiene datos de estudiantes.
- El progreso se mantiene separado por perfil/instalación y debe seguir el modelo de persistencia actual de StudIA, tras auditarlo.

## Decisiones pendientes de G0

- Cómo se registran módulos y contenidos.
- Dónde se guardan preferencias y progreso.
- Si el modo portable y servidor utilizan persistencias distintas.
- Qué tipos de actividades existen y qué contratos exigen.
- Qué componentes soportan diagramas interactivos y quizzes.
- Cómo se exporta el portable.
- Qué estructura deben adoptar los perfiles individuales.

## Prohibiciones

No migrar de framework, no introducir backend, no reemplazar el sistema de progreso, no cambiar el diseño global ni reestructurar todos los módulos sin especificación, diseño y aprobación.
