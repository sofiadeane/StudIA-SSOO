# Entrega para Agus: cómo retomar StudIA

Esta copia contiene el curso común de Sistemas Operativos y el módulo piloto M03, **Planificación de procesos**, usado como referencia de calidad.

## Estado al entregar

- El repositorio ya pasó la auditoría técnica, ingestión de fuentes, catálogo de transcripciones, banco de finales, mapa curricular, contrato pedagógico, perfiles e integración de StudIA.
- M03 tiene cuatro lecciones, diagnóstico, ejercicios variados, fuentes trazables y recorrido intensivo configurado para Agus.
- Las lecciones M03 son el patrón editorial: explicación progresiva, continuidad narrativa, ejemplos resueltos, diagramas Gantt cuando hay una secuencia temporal, mapas explicados y actividades posteriores a la enseñanza.
- Las clases de planificación se consultaron en tres versiones del profesor; no reemplazar su terminología por una explicación genérica de internet.
- `sources/personal/agus/` puede estar vacío. Eso no bloquea el trabajo: el diagnóstico contra el currículum común reemplaza por ahora al crosswalk de facultades.
- El progreso de Sofía no forma parte de esta entrega. El progreso de Agus debe permanecer separado y local.

## Comandos iniciales

```bash
cd app
npm install
npm test
npm run build
npm run dev
```

Abrir `http://localhost:5173/#/modulo/m03` y elegir el perfil Agus. Las lecciones de referencia son:

- `#/modulo/m03/m03-l01`
- `#/modulo/m03/m03-l02`
- `#/modulo/m03/m03-l03`
- `#/modulo/m03/m03-l04`

## Fuentes y límites

- Las fuentes originales están bajo `sources/` y no se borran, renombran ni editan.
- Todo contenido académico importante debe conservar `source_id` y localizador: página, sección o timestamp.
- Las fuentes compartidas son el currículum objetivo. Las fuentes personales de Agus, si aparecen, se agregan solo bajo `sources/personal/agus/`.
- La ausencia de un tema en los materiales personales significa `not_covered_in_source`, nunca “Agus no lo sabe”. Eso se decide con diagnóstico.
- No agregar conocimiento externo silenciosamente. Si hace falta, etiquetarlo como ampliación externa.

## Qué debe quedar fuera de una copia para compartir

- `app/data/` y cualquier estado de progreso local.
- Datos, apuntes o resultados privados de Sofía.
- Secretos, credenciales, archivos `.env` y artefactos de sistema.

El prompt autónomo que sigue debe pegarse en Claude Code desde la raíz de esta copia.
