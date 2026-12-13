# Source of Truth, Provenance & Academic Audit

## Jerarquía de fuentes

1. Programa oficial: alcance y obligatoriedad.
2. Videos/transcripciones del jefe de cátedra y materiales oficiales: explicaciones, enfoque, terminología y énfasis.
3. Consignas de finales: evidencia de evaluación y formulación real.
4. Resoluciones: referencia de solución a verificar; indicar si son oficiales, del profesor, de estudiante o desconocidas.
5. Apuntes propios y de terceros: complemento y contraste.
6. Fuentes externas: apoyo explícito cuando falta información; no sustituir contenido de cátedra sin marcarlo.
7. Resúmenes/salidas LLM o NotebookLM: ayudas de navegación, nunca autoridad primaria.

## Registro de fuentes

Cada fuente debe tener:

- `source_id` estable.
- `original_filename` y ruta.
- `source_type`.
- `provenance` (oficial, video docente, final, apunte propio, apunte tercero, externo, generado).
- `sha256`.
- `extraction_status`.
- `language` si se conoce.
- Metadatos explícitos (fecha, video ID, turno) o `unknown`.
- Referencias a derivados, sin reemplazar el original.

## Localizadores obligatorios

- PDF: página física del archivo y, si existe, fecha del examen.
- VTT/Markdown de video: YouTube ID + timestamp inicial/final.
- PPTX/DOCX: página/diapositiva/sección o locator disponible.
- Apunte: archivo + heading o número de página.

Nunca inventar un localizador. Si el texto se extrajo sin localizador suficiente, registrar la limitación.

## Estados de verificación

- `verified_primary`: evidencia directa de fuente primaria revisada.
- `corroborated`: evidencia primaria y corroboración independiente compatible.
- `single_source`: respaldo en una fuente, sin corroboración adicional.
- `conflicting`: evidencia contradictoria.
- `pending_visual_check`: extracción de tabla, figura o página dudosa.
- `pending_review`: evidencia insuficiente o interpretación no confirmada.
- `external_only`: respaldado solo por una fuente externa.

No traducir estos estados a porcentajes de certeza ficticios.

## Reglas de contenido

- Distinguir una afirmación textual de una interpretación del analista.
- Guardar fragmento o resumen fiel de evidencia, no copiar indiscriminadamente grandes pasajes.
- Si las fuentes discrepan, crear un registro de conflicto con ambas evidencias y una pregunta de revisión.
- No asumir que una clase que no menciona un tema prueba que el tema no fue enseñado.
- No inferir el turno por el título salvo que esté explícito; si se infiere, marcarlo como inferencia y explicar la evidencia.
- No fusionar diferentes videos solo porque sus temas coincidan.

## Tratamiento de subtítulos

- Los originales permanecen inmutables.
- Los pares `.es-orig.vtt` y `.es.vtt` se compararon: 188 de 188 pares fueron informados como idénticos byte por byte.
- Usar un único archivo canónico por video para procesar, preferentemente `.es-orig.vtt`, tras verificar los hashes locales.
- Mantener el alias en originales y manifestar su relación `byte_identical_alias_of`.
- Videos con distintos YouTube IDs siempre son fuentes distintas aunque tengan títulos/temas parecidos.
- Conservar timestamps.
- No corregir automáticamente términos técnicos dudosos.

## Tratamiento de finales

- Cada examen y pregunta conserva su registro individual.
- Repeticiones y variantes se relacionan mediante `family_id`, sin borrar preguntas.
- Guardar separadamente consigna, respuesta proporcionada y solución verificada.
- Las resoluciones de origen desconocido no se consideran verdad.
- Revisar visualmente PDFs cuando tablas, diagramas o caracteres sean importantes y la extracción no sea fiable.
- El inventario compartido mostraba 53 PDFs de finales frente a una expectativa de 55. Resolver discrepancia con la usuaria y el material, no fabricar los dos faltantes.

## Política de citas y copyright

Utilizar fragmentos breves necesarios para trazabilidad y estudio. Conservar la referencia al material original; no reproducir extensamente material protegido si no es necesario. Los materiales del curso son para uso privado de estudio y su distribución a Agus debe limitarse a archivos que la usuaria tenga derecho a compartir.
