# Product Requirements — StudIA-Sistemas Operativos

## Objetivo del producto

Convertir fuentes de cátedra y finales históricos en un curso interactivo, visual, completo, auditable y adaptativo, integrado en la instancia existente de StudIA.

## Requisitos funcionales

| ID | Requisito | Prioridad |
|---|---|---|
| FR-001 | Inventariar fuentes con IDs estables, hashes, tipo, procedencia y estado de extracción. | Must |
| FR-002 | Conservar originales y derivados por separado; ninguna transformación destruye fuentes. | Must |
| FR-003 | Procesar subtítulos por video ID, conservando timestamps y texto. | Must |
| FR-004 | Distinguir duplicados técnicos de subtítulos de grabaciones distintas sobre el mismo tema. | Must |
| FR-005 | Catalogar exámenes y preguntas individualmente, con fecha, tipo, tema, página y solución disponible. | Must |
| FR-006 | Reconocer familias/arquetipos sin eliminar las consignas particulares. | Must |
| FR-007 | Calcular frecuencia por examen y frecuencia por pregunta, por período y tema. | Must |
| FR-008 | Crear mapa curricular y prerrequisitos basados en el programa y material docente. | Must |
| FR-009 | Crear mapa de cobertura y conflictos entre fuentes. | Must |
| FR-010 | Generar módulos con objetivos, mapa de exploración, bloques coherentes y actividades variadas. | Must |
| FR-011 | Proporcionar tutor con pistas progresivas y registro del nivel de ayuda. | Should |
| FR-012 | Registrar dominio por estudiante y competencia, no solo avance de módulos. | Must |
| FR-013 | Personalizar rutas de Sofía y Agus sin duplicar el currículum común. | Must |
| FR-014 | Ofrecer recuperación activa en múltiples formatos y contextos. | Must |
| FR-015 | Programar repasos espaciados según desempeño, demora, pistas y errores recurrentes. | Should |
| FR-016 | Reservar respuestas largas de desarrollo para simulacros. | Must |
| FR-017 | Generar simulacros configurables con corrección y diagnóstico. | Should |
| FR-018 | Empaquetar una copia limpia y personalizable para Agus. | Must |
| FR-019 | Permitir desafíos compartibles mediante archivo local solo si se aprueba su diseño como feature. | Could |

## Requisitos no funcionales

| ID | Requisito | Prioridad |
|---|---|---|
| NFR-001 | Reutilizar la app y componentes existentes antes de crear alternativas. | Must |
| NFR-002 | Mantener compatibilidad con los modos de ejecución y build reales de StudIA. | Must |
| NFR-003 | No incorporar dependencias pesadas sin justificación. | Should |
| NFR-004 | Mantener progreso local separado por estudiante. | Must |
| NFR-005 | La distribución no debe contener datos personales ni progreso de Sofía. | Must |
| NFR-006 | Toda transformación de fuentes debe ser reproducible e idempotente. | Must |
| NFR-007 | Mantener accesibilidad, diseño responsive y coherencia estética de StudIA. | Should |
| NFR-008 | Los artefactos estructurados deben validar esquema y referencias. | Must |
| NFR-009 | Los errores de extracción o evidencia incompleta deben quedar visibles, no ocultos. | Must |

## Requisitos académicos

| ID | Requisito |
|---|---|
| ACAD-001 | El programa oficial gobierna el alcance de la materia. |
| ACAD-002 | El material del jefe de cátedra gobierna terminología, enfoque y explicaciones objetivo. |
| ACAD-003 | Los finales informan formatos y habilidades evaluadas; no predicen por sí solos el futuro. |
| ACAD-004 | Las resoluciones no oficiales o no verificadas se etiquetan como hipótesis. |
| ACAD-005 | Cada concepto relevante debe enlazar a una o más evidencias localizables. |
| ACAD-006 | Las contradicciones se registran para revisión humana. |
| ACAD-007 | La cobertura del programa debe auditarse independientemente de la frecuencia histórica. |

## Requisitos pedagógicos

| ID | Requisito |
|---|---|
| PED-001 | Cada unidad comienza con un mapa de exploración útil para entender el panorama. |
| PED-002 | Los bloques tienen identidad conceptual y tamaño manejable; evitar microfragmentación. |
| PED-003 | Incluir ejemplos resueltos y retirar ayudas progresivamente. |
| PED-004 | Comprobar un mismo objetivo mediante distintas operaciones cognitivas. |
| PED-005 | Intercalar familias de ejercicios cuando existan los prerrequisitos. |
| PED-006 | Espaciar revisiones según desempeño y estabilidad de recuperación. |
| PED-007 | Auditar pistas involuntarias en opciones y consignas. |
| PED-008 | No equiparar respuestas con ayuda y respuestas independientes. |
| PED-009 | Los desarrollos largos se reservan para simulacros. |
| PED-010 | La carga diaria debe considerar tiempo real, cansancio y descansos. |

## Fuera de alcance

Ver `00-project-constitution.md`.

## Criterio general de release

No se libera una unidad si tiene objetivos curriculares sin cubrir, afirmaciones clave sin evidencia, soluciones sin validar, pruebas de actividad incompletas o regresiones técnicas.
