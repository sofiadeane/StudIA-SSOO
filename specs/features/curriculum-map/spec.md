# Especificación — Taxonomía, mapa curricular y prioridades (G3)

Estado: implementada y verificada — pendiente de aceptación humana G3.
Gate: G3. Alcance: diseño del currículum común de StudIA; no genera módulos ni modifica la app.

## Problema y objetivo

El corpus ya tiene fuentes inventariadas, transcripciones catalogadas, un banco histórico preliminar y tres reportes auxiliares de NotebookLM. Falta convertirlos en un mapa curricular auditable que cubra el programa oficial, explicite prerrequisitos y separe alcance curricular de recurrencia histórica.

## Usuarios y escenarios

- Sofía revisa el mapa, conflictos y prioridades antes de que se diseñen módulos.
- Agus usará el mismo currículum objetivo en un crosswalk posterior; sus brechas no se mezclan con la taxonomía común.
- El equipo de contenido necesita localizar cada tema en fuentes y distinguir evidencia primaria, inferencia y pendiente.

## Alcance

- Taxonomía estable de las 9 unidades del programa analítico, con temas y subtemas.
- Mapa de prerrequisitos, relaciones integradoras y unidades de aprendizaje manejables.
- Matriz de cobertura: cada tema obligatorio con evidencia, estado y localizadores.
- Matriz de prioridades con dimensiones separadas: importancia curricular, recurrencia histórica observada, recurrencia reciente observada, diversidad de arquetipos, complejidad y dependencia de prerrequisitos.
- Registro visible de conflictos, extracción parcial, ausencia de evidencia y citas NotebookLM pendientes.

## Fuera de alcance

- Generar módulos, actividades, diagnósticos o planes de estudio.
- Convertir frecuencia histórica en probabilidad de examen.
- Fusionar videos por similitud, descartar temas poco frecuentes o usar NotebookLM como fuente primaria.
- Resolver automáticamente conflictos semánticos o páginas marcadas para revisión visual.

## Requisitos funcionales

- FR-CM-001: Representar las 9 unidades obligatorias del programa oficial con IDs determinísticos.
- FR-CM-002: Asociar cada tema a `source_id`, tipo de evidencia, estado de verificación y localizador cuando exista.
- FR-CM-003: Separar cobertura del programa, tratamiento docente y evidencia de evaluación.
- FR-CM-004: Definir prerrequisitos y temas integradores con justificación textual.
- FR-CM-005: Calcular matrices reproducibles desde los derivados existentes, conservando la marca heurística de los conteos preliminares.
- FR-CM-006: Registrar conflictos y faltantes sin rellenarlos por inferencia.

## Requisitos no funcionales

- NFR-CM-001: IDs, orden y salidas determinísticos; no depender de la fecha ni del orden del filesystem.
- NFR-CM-002: No modificar archivos bajo `sources/` ni reemplazar derivados curados existentes.
- NFR-CM-003: Toda prioridad debe ser explicable por dimensiones visibles y evidencia enlazada.
- NFR-CM-004: Las salidas deben poder regenerarse sin duplicación y detectar cambios por SHA-256.

## Requisitos académicos y pedagógicos

- ACAD-CM-001: El programa oficial fija el alcance, incluyendo Seguridad y Protección y Virtualización aunque su presencia en finales sea baja.
- ACAD-CM-002: Clases/materiales fijan terminología y tratamiento; finales fijan formatos y habilidades observadas.
- ACAD-CM-003: Recurrencia histórica se informa como observación del corpus (`keyword_heuristic_pending_review` cuando corresponda), nunca como predicción.
- ACAD-CM-004: Las afirmaciones NotebookLM solo pueden apoyar navegación si tienen evidencia primaria trazable; las demás quedan pendientes.
- PED-CM-001: Agrupar por unidades conceptuales y bloques manejables, evitando microfragmentación.
- PED-CM-002: Explicitar qué conocimientos preceden a cada procedimiento y qué temas requieren integración.

## Evidencias y referencias de entrada

- Programa: `src-565ee8e5448b0d068e4af256`, extracción PDF por páginas 1–5.
- Clases: `knowledge-base/normalized/video-catalog.json`, `transcript-topic-index.json` y `topic-source-map.json`; clasificación actual heurística pendiente.
- Finales: `knowledge-base/exams/exam-statistics.json`, `questions.jsonl`, `exercise-archetypes.json`; 54 PDFs y 368 preguntas heurísticas.
- NotebookLM: `knowledge-base/normalized/notebooklm-evidence-index.json`; 46 referencias locales y 69 pendientes, siempre auxiliares.
- Provenance: `specs/02-source-of-truth-and-provenance.md` y contratos de `specs/04-data-contracts.md`.

## Criterios de aceptación del diseño

- Given el programa oficial, When se revisa la taxonomía, Then aparecen las 9 unidades y cada una tiene estado de evidencia.
- Given un tema con frecuencia cero en finales, When se genera la cobertura, Then permanece incluido si pertenece al programa y se marca la ausencia de evaluación observada.
- Given una prioridad, When se inspecciona, Then sus dimensiones y fuentes son visibles sin una puntuación opaca ni lenguaje predictivo.
- Given una cita NotebookLM no resoluble, When se genera la matriz, Then no se presenta como evidencia primaria y queda en `pending_review`.
- Given dos ejecuciones sin cambios, When se regeneran las salidas, Then IDs y contenido semántico permanecen estables.

## Riesgos y preguntas abiertas para la aprobación

- El PDF del programa contiene unidades 8 y 9, mientras que los índices heurísticos actuales no tienen tópicos explícitos equivalentes; debe conservarse la cobertura y marcarse la brecha.
- El banco tiene secciones y familias aún preliminares; no usar esos campos como hechos verificados.
- Debe decidirse si la matriz de prioridad muestra valores ordinales cualitativos (`alto/medio/bajo`) o solamente dimensiones y justificaciones, manteniendo siempre la separación de dimensiones.
