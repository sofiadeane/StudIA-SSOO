# Plan maestro: de las fuentes de SSOO a un curso que alcance para aprobar el final

Para quien lo implemente en su compu (con Claude Code). Se lee de arriba hacia abajo y cada fase termina con una **prueba de "listo"** que se puede chequear sin criterio subjetivo. No avances de fase sin pasarla.

## 0. Idea central

El final se aprueba **resolviendo ejercicios**, no sabiendo teoría. Por eso el curso se construye **desde el examen hacia atrás**:

```
finales (PDF) → preguntas limpias → familias de ejercicios → soluciones verificadas
              → fichas de concepto (con lo que dice el profesor en los videos)
              → módulos (teoría mínima + práctica) → simulacros → repaso espaciado
```

Reglas fijas para todas las fases:

1. **Nunca inventar.** Todo dato académico lleva `source_id` + localizador (página o timestamp). Si no hay fuente, se marca `unverified`.
2. **No deduplicar videos por tema.** Los 188 son distintos (otras comisiones, otros ejemplos).
3. **Nada de pasar el corpus entero a un LLM.** Scripts para contar/buscar; LLM solo para clasificar, resolver y redactar fragmentos chicos.
4. **Las resoluciones de finales no son verdad hasta verificarse** (ver Fase 3).
5. **Cada fase deja archivos en el repo**, no en la conversación. Se commitea al terminar cada fase.
6. Las fuentes originales en `sources/` no se tocan.

Estado de partida (verificado en el repo): 54 finales PDF, 368 preguntas extraídas con 0 soluciones, 283 marcadas `visual_review`, 84 `question_id` duplicados, 0 familias, 1 módulo real (M03 Planificación), 188 videos transcriptos, guías de ejercicios de la cátedra (8 PDF) y programa oficial.

---

## Fase 0 · Preparación (½ día)

**Objetivo:** entorno que funciona y repo limpio.

1. Instalar Node ≥ 22.12 y Python 3.10+. Desde la raíz:
   ```bash
   cd app && npm install && npm test && npm run build
   python3 -m unittest discover -s ../scripts -p "test_*.py"
   ```
2. Sacar del corpus lo que no es de SSOO: `apuntes/apunte.md` y `apuntes/guia.md` son de **Administración General**. Moverlos a `sources/personal/_fuera-de-alcance/` (no borrar).
3. Mover `.respaldo-antes-flashcards-2026-12-01.tar.gz` fuera del repo.
4. Crear rama de trabajo: `git checkout -b plan-maestro`.
5. Decidir el "final 55": con 54 PDFs, anotar en `audits/exam-count-reconciliation.md` "cerrado: 54 confirmados, sin evidencia del 55" y seguir. No bloquea nada.
6. Crear `work/` (en `.gitignore`) para imágenes y temporales.

**Listo cuando:** tests y build pasan, `git status` limpio, rama creada.

---

## Fase 1 · Banco de preguntas limpio (2–3 días)

**Problema:** la extracción por texto rompe matrices y tablas (deadlock, memoria, E/S, FS). Hay duplicados y preguntas sin tema.

**Método:** extraer **con visión**, no con texto.

1. Convertir cada PDF a imágenes por página (una vez):
   ```bash
   brew install poppler
   mkdir -p work/finales-img
   for f in sources/shared/finales/*.pdf; do
     n=$(basename "$f" .pdf | tr ' ' '_')
     pdftoppm -r 110 -png "$f" "work/finales-img/$n"
   done
   ```
2. Por cada final, pedirle a Claude Code que lea las imágenes y escriba `knowledge-base/exams/v2/<source_id>.json` con este esquema:
   ```json
   {
     "exam_id": "src-...", "date": "2022-12-06", "date_status": "confirmed|from_filename|unknown",
     "questions": [{
       "qid": "<exam_id>:q03", "number": 3, "pages": [2],
       "type": "multiple_choice|true_false|exercise|theory|code",
       "statement": "texto completo, con tablas en Markdown",
       "tables_reconstructed": true,
       "data": {"...": "valores numéricos estructurados si hay matrices, tiempos, direcciones"},
       "confidence": "high|medium|low"
     }]
   }
   ```
3. Lotes de **5 finales por sesión** (para no saturar contexto). Un lote = un commit.
4. Script `scripts/validate_exam_v2.py` (pedírselo a Claude): falla si hay `qid` duplicado, enunciado vacío, matriz con filas desparejas, o `confidence: low` sin nota.
5. **Revisión humana por muestreo:** abrí 1 de cada 5 finales y compará JSON vs PDF. Si encontrás más de 1 error cada 10 preguntas, repetí ese lote.

**Prompt base (pegar en Claude Code):**
> Leé las imágenes `work/finales-img/<prefijo>*.png` y transcribí cada pregunta al esquema de `knowledge-base/exams/v2/SCHEMA.md`. No resuelvas nada. Reconstruí las tablas en Markdown celda por celda; si una celda no se lee, poné `"?"` y bajá `confidence`. No inventes preguntas ni completes enunciados cortados.

**Listo cuando:** 54 JSON validados, 0 duplicados, 0 enunciados vacíos, muestreo con error < 10 %.

---

## Fase 2 · Taxonomía y familias de ejercicios (2 días)

**Objetivo:** convertir ~370 preguntas en **30–50 familias** (tipos de ejercicio que se repiten con otros datos). Esa lista *es* el temario real de estudio.

1. Fijar la taxonomía en `knowledge-base/taxonomy.json` partiendo del programa (`reports/course-map.md`: 9 unidades, 34 temas). Cada pregunta recibe `topic_id` (1 tema) y `skills` (qué operación pide).
2. Clasificar con LLM **por lotes de 40 preguntas** y guardar `knowledge-base/exams/v2/classification.jsonl`. Revisar a mano un 10 %.
3. Agrupar en familias: `knowledge-base/families/<fam-id>.json`
   ```json
   {
     "family_id": "mem-paginacion-traza",
     "topic_id": "topic-05-memoria",
     "operation": "trazar reemplazo de páginas (FIFO/LRU/óptimo) y contar fallos",
     "variants": ["qid1", "qid2"],
     "exams_count": 9, "years": [2019, 2022, 2023],
     "difficulty_range": [2, 4],
     "common_errors": ["..."]
   }
   ```
4. Calcular **por familia**: en cuántos exámenes aparece, años, y si es ejercicio o pregunta teórica. Reportar en `reports/families-report.md`. Aclarar en el reporte que la frecuencia describe el pasado y **no predice** el próximo final.
5. Seguridad y Virtualización: confirmar contra el banco si tienen preguntas reales. Si no tienen, quedan como módulos de lectura corta al final.

**Listo cuando:** toda pregunta tiene tema y familia (o `orphan` justificado), y `families-report.md` lista familias ordenadas por frecuencia.

---

## Fase 3 · Soluciones verificadas (3–5 días, la fase más importante)

**Regla:** una solución solo es `verified` si coincide por **dos caminos independientes**.

Para cada familia, resolver 2–3 instancias (las más recientes y una difícil):

1. **Camino A:** Claude resuelve desde cero, mostrando el procedimiento paso a paso (sin mirar ninguna resolución existente).
2. **Camino B** (uno de estos, en orden de preferencia):
   - resolución o criterio en la **guía de ejercicios de la cátedra** (`sources/shared/material-catedra/Guia Ejercios/`);
   - el profesor resolviendo un ejercicio equivalente en un video (buscar por timestamp, ver Fase 4);
   - para ejercicios mecánicos (planificación, banquero, paginación, FS): un **script determinístico** que simule el algoritmo. Pedirle a Claude que lo escriba en `scripts/solvers/` con tests.
3. Comparar A y B. Si no coinciden, no se publica: se anota en `knowledge-base/solutions/disputes.md` y se resuelve mirando el procedimiento del profesor.

Guardar en `knowledge-base/solutions/<qid>.json`:
```json
{"qid": "...", "answer": "...", "steps": ["..."], "method_a": "llm", "method_b": "guia p.14 | video XYZ 00:41:10 | solver",
 "status": "verified|disputed|unverified", "notes": ""}
```

**Atajo valioso:** los solvers de planificación (FCFS/SJF/RR/prioridades), banquero/detección de deadlock, reemplazo de páginas y planificación de disco permiten generar **variantes infinitas con respuesta correcta garantizada**. Priorizalos.

**Listo cuando:** cada familia tiene ≥ 2 instancias `verified`; las `disputed` están listadas y acotadas.

---

## Fase 4 · Fichas de concepto desde los videos (3 días)

**Objetivo:** reemplazar ver 188 videos por una ficha corta por concepto, con la terminología del profesor.

1. Indexar transcripciones una vez (ya hay `scripts/catalog_transcripts.py`; los textos están en `sources/shared/transcripciones/normalizadas/transcripts/`).
2. Para cada familia/concepto, buscar con grep/índice **solo los fragmentos** donde el profesor lo explica (términos clave de la familia). Traer 5–10 fragmentos con timestamp, de **más de una versión de clase** (lunes/martes/jueves).
3. Pedirle a Claude que redacte `knowledge-base/sheets/<concepto>.md`:
   - definición con las palabras del profesor,
   - explicación en máx. 1 página,
   - **un ejemplo resuelto** completo,
   - errores típicos que el profesor remarca,
   - diferencias entre versiones de clase si las hay (marcar, no fusionar),
   - lista de fuentes con `source_id` + timestamp.
4. Si el profesor contradice a la bibliografía o a otra clase, anotarlo. No elegir en silencio.
5. Si un concepto no aparece en videos, marcar `not_covered_in_source` y usar solo programa/guías. Cualquier ampliación externa se etiqueta "externa".

**Prompt base:**
> Con estos fragmentos de transcripción (cada uno con su timestamp) redactá la ficha del concepto X siguiendo `knowledge-base/sheets/TEMPLATE.md`. Usá solo lo que está en los fragmentos. Citá cada afirmación importante con `[source_id @ hh:mm:ss]`. Si falta algo, escribilo en "Huecos", no lo completes.

**Listo cuando:** cada familia tiene ficha, y un script verifica que toda ficha tiene ≥ 1 cita con timestamp que existe en la transcripción.

---

## Fase 5 · Producción de módulos (1–2 semanas)

**Molde:** `app/src/course/modules/m03-planificacion.ts` (patrón editorial de referencia) y `app/docs/curso/GUIA-AUTORES.md`.

**Orden sugerido** (por cantidad de preguntas en el banco heurístico, a confirmar con `families-report.md`): Procesos → Memoria → E/S → Deadlock → Sincronización/Concurrencia → Hilos → File System → Arquitectura/Intro → Seguridad y Virtualización. Planificación ya está.

**Estructura fija de cada módulo (4 lecciones de ~40 min):**
1. Problema + mapa de exploración.
2. Teoría mínima con ejemplo resuelto (desde las fichas).
3. Práctica guiada con ayuda gradual (pregunta → pista conceptual → pista de procedimiento → ejemplo análogo → solución).
4. Integración y transferencia con **variantes** de familias de final.

**Reglas de calidad de ejercicios:**
- Cada concepto se evalúa con ≥ 3 operaciones distintas (clasificar, calcular, detectar error, predecir, explicar breve).
- Sin pistas involuntarias: alternativas de igual longitud y estructura, respuesta correcta no siempre en la misma posición.
- Desarrollo largo solo en simulacros.

**Un módulo por sesión de Claude Code**, con este flujo:
1. Darle la ficha + las familias + el molde M03.
2. Que genere el módulo.
3. Correr el validador (abajo).
4. Vos lo recorrés en la app y lo resolvés como si fuera un final.

**Validador automático** (`scripts/validate_module.py` o un test vitest; pedirle a Claude que lo escriba antes del primer módulo). Debe fallar si:
- un concepto no tiene ≥ 3 ejercicios de operaciones distintas;
- un ejercicio carece de `sourceRefs`;
- hay una respuesta que no coincide con `knowledge-base/solutions/`;
- una familia del banco no aparece en ningún ejercicio del módulo;
- hay alternativas de longitud muy desbalanceada.

Extender `app/src/course/integrity.test.ts` para eso.

**Listo cuando (por módulo):** `npm test` y `npm run build` pasan, el validador pasa, y te resolviste 5 ejercicios de ese módulo sin ayuda en la app.

---

## Fase 6 · Práctica y repaso espaciado (3–4 días)

La app ya tiene flashcards, práctica, progreso y planes. Revisar con `app/src/learning/mastery.ts` y `pedagogy.ts` que:

1. El **dominio** se calcule por desempeño en ejercicios (no por lecciones vistas).
2. Los errores reprogramen el ejercicio con intervalos crecientes (1, 3, 7, 14 días).
3. Exista una sesión **"mezclada"** que intercale familias de distintos módulos (práctica intercalada).
4. Los solvers de la Fase 3 alimenten ejercicios con **datos generados** para mecánicos (planificación, banquero, paginación, disco).

**Listo cuando:** una sesión de 30 min genera ejercicios de varios módulos, y fallar uno lo hace reaparecer.

---

## Fase 7 · Simulacros y criterio de "estoy listo" (3 días)

1. Armar 6–8 simulacros en `app/src/course/exams/` con el **formato de un final real** (mezcla de verdadero/falso fundamentado y 2–3 ejercicios), usando preguntas del banco distribuidas por familia, no por año.
2. Cada simulacro con **rúbrica de puntaje** hecha desde las soluciones verificadas.
3. Criterio de listo (fijarlo ahora, antes de ver resultados):
   - ≥ 3 simulacros completos con ≥ 70 % **sin ayudas**, en el tiempo real del examen, en días distintos;
   - ninguna familia frecuente por debajo de 60 %.
4. La app debe mostrar **qué familias fallás**, no solo un puntaje global.

**Listo cuando:** existe el flujo simulacro → corrección → lista de familias débiles → plan de repaso.

---

## Fase 8 · Cierre y mantenimiento

1. Auditoría final: 5 ejercicios al azar por módulo contra las fuentes; todas las `disputed` resueltas o visibles en la app como "dudoso".
2. Tests y build verdes, `dist-portable` generado.
3. Si hay un final nuevo: sumarlo por Fases 1–3 y re-correr el reporte de familias.
4. Excluir al compartir: `app/data/`, progreso local, archivos privados, `.env`, `node_modules`.

---

## Cronograma orientativo (3–4 h/día)

| Semana | Fases | Entregable |
|---|---|---|
| 1 | 0, 1, 2 | Banco limpio y familias |
| 2 | 3, 4 | Soluciones verificadas y fichas |
| 3 | 5 (4–5 módulos de mayor peso) + 6 | Primeros módulos usables y repaso espaciado |
| 4 | 5 (resto) + 7 | Simulacros y criterio de listo |
| 5 | 8 + estudio con la app | Auditoría y ronda de simulacros |

**Atajo si hay poco tiempo:** hacer Fases 0–4 completas y solo los módulos de las 5 familias más frecuentes. Con fichas + soluciones verificadas + simulacros ya se puede estudiar con buena cobertura.

## Cómo trabajar con Claude Code sin quemar contexto

- Una sesión = una tarea acotada (un lote de 5 finales, un módulo, una ficha).
- Siempre empezar con: "Leé `distribution/PLAN-MAESTRO.md` y hacé solo la Fase N, paso M. Verificá el estado actual antes de generar nada."
- Que guarde resultados en archivos y haga commit al final de cada lote.
- Ante una duda académica: registrar en `knowledge-base/solutions/disputes.md` y preguntar al humano; no elegir en silencio.

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Transcripción de PDF con errores en matrices | Visión + muestreo humano (Fase 1) |
| Soluciones erróneas con aspecto convincente | Doble camino + solvers determinísticos (Fase 3) |
| Las clases de distintas comisiones se contradicen | Registrar diferencias en las fichas, preguntarle al profesor en consulta |
| Módulos hermosos pero sin práctica suficiente | Validador de ejercicios + simulacros sin ayuda (Fases 5 y 7) |
| Sobreestimar el dominio | Progreso por desempeño; criterio de listo fijado de antemano |
| Quedarse sin tiempo | Cortar por frecuencia de familias, no por orden de programa |
