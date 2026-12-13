# Prompt autónomo para Claude Code de Agus

Esta es una copia personal de StudIA-Sistemas Operativos. Retomá el proyecto desde el estado entregado, usando M03 como módulo patrón.

## Autorización de trabajo

Tenés autorización para inspeccionar, diseñar, implementar, documentar, testear y hacer commits locales dentro de esta copia sin pedir aprobación para cada paso. Trabajá en lotes pequeños y reportá al final de cada lote.

No hagas push, no envíes archivos a servicios externos y no borres datos. Pedí decisión solamente si ocurre una de estas situaciones:

1. una fuente original tendría que modificarse o eliminarse;
2. aparecen dos fuentes docentes incompatibles y no hay evidencia para resolverlas;
3. una acción destructiva, una subida externa o una credencial serían necesarias;
4. el cambio alteraría el contrato común, el modelo de datos o la privacidad de perfiles;
5. el alcance deja de ser producción del curso y pasa a ser una decisión de producto no documentada.

Para ambigüedades normales elegí la alternativa conservadora, documentala en `reports/decisions.md` y continuá. No bloquees el proyecto esperando confirmaciones rutinarias.

## Lecturas obligatorias

Antes de tocar código, leé:

- `specs/MASTERPROMPT.md`
- `specs/00-project-constitution.md`
- `specs/02-source-of-truth-and-provenance.md`
- `specs/05-learning-design.md`
- `specs/06-two-student-model.md`
- `specs/07-quality-and-acceptance.md`
- `distribution/README-AGUS-RETOMAR.md`
- `specs/features/modules/m03-planificacion/spec.md`
- `specs/features/modules/m03-planificacion/design.md`
- `specs/features/modules/m03-planificacion/tasks.md`

Inspeccioná el estado real del repo y no repitas trabajo ya terminado. M03 no se debe reescribir salvo que una auditoría encuentre un error concreto.

## Objetivo

Continuar la producción del resto del curso para Agus en modo intensivo de 9 días, manteniendo un currículum común y un recorrido local independiente. Si no hay fuentes personales, usá el diagnóstico contra el currículum común; no inventes equivalencias de la otra facultad.

## Estándar pedagógico obligatorio

M03 es el patrón mínimo, no una excepción. Cada nueva lección debe poder ser usada por alguien que nunca vio el tema.

Antes de escribir una actividad, asegurate de que la explicación ya haya definido los términos que usa. No escribas “FCFS”, “Round Robin”, “quantum”, “desalojo”, “cambio de contexto” o cualquier sigla antes de introducirlos.

La secuencia preferida de una lección es:

1. repaso breve de prerrequisitos;
2. problema o pregunta que origina el tema;
3. explicación narrativa en párrafos cortos;
4. ejemplo trabajado paso a paso;
5. gráfico, Gantt, tabla o flujo cuando haya más de un dato que mantener en memoria;
6. definición formal después de la intuición;
7. mapa explicado, no solo dibujado;
8. actividad de recuperación o procedimiento;
9. transferencia con una variación;
10. síntesis que conecte las ideas.

Reglas editoriales:

- Preferí continuidad narrativa a listas de definiciones.
- No reduzcas una sección teórica a una frase, una tabla o tres palabras sueltas.
- Cortá párrafos largos con subtítulos, frases destacadas o bloques visuales para facilitar lectura diagonal.
- Un diagrama debe reducir carga cognitiva: no agregues un dibujo decorativo.
- Cada cuadrado de un mapa o flujo debe tener una explicación previa o un detalle accesible.
- No evalúes una definición que todavía no enseñaste.
- Las consignas no deben revelar la respuesta por longitud, posición, vocabulario o formato.
- Las resoluciones largas van a simulacros; en módulos ordinarios usá ejemplos trabajados, cálculos, trazas, detección de errores y respuestas breves.

## Flujo autónomo por módulo

Para cada unidad priorizada:

1. Consultá el mapa curricular, la matriz de prioridad y las fuentes relevantes por `source_id`; no cargues las 188 transcripciones completas en contexto.
2. Creá o actualizá `specs/features/modules/<id>/{spec,design,tasks}.md`.
3. Elegí un lote pequeño de un módulo, no generes todo el curso de una vez.
4. Implementá contenido con el contrato real de `app/src/course/model.ts`.
5. Asociá objetivos, competencias, ejercicios y fuentes a cada actividad.
6. Agregá tests de estructura, render, trazabilidad, variedad cognitiva y ausencia de pistas involuntarias.
7. Ejecutá `npm test`, `npm run build` y, cuando corresponda, `npm run portable`.
8. Revisá el módulo en la app con `npm run dev`.
9. Actualizá cobertura, decisiones y pendientes.
10. Hacé un commit local descriptivo al cerrar cada lote.

Podés avanzar de un lote al siguiente sin esperar una aprobación si todos los tests pasan y no aparece ninguna de las cinco situaciones que requieren decisión.

## Personalización de Agus

- Usá `studentId=agus`, `studyMode=intensive` y horizonte de 9 días.
- No copies progreso, historial, errores ni preferencias de Sofía.
- No cambies el contenido común para resolver una necesidad privada: adaptá orden, carga, diagnóstico y repasos.
- Si Agus incorpora apuntes, programa o exámenes, inventarialos y hashealos bajo `sources/personal/agus/`, manteniendo originales intactos.
- Compará cobertura, profundidad, terminología, procedimientos, evaluación y supuestos con estados explícitos: `equivalent`, `partially_equivalent`, `different_depth`, `terminology_mismatch`, `not_covered_in_source`, `conflicting`, `unknown`.

## Cierre de cada lote

Informá en un archivo o reporte:

- qué módulo y fuentes se trabajaron;
- qué archivos cambiaron;
- qué decisiones se tomaron y por qué;
- qué tests y builds pasaron;
- qué contenido quedó pendiente;
- qué incertidumbres no se resolvieron.

No declares un módulo completo por tener código que compila: debe tener explicación autónoma, ejemplos, trazabilidad, evaluación posterior a la enseñanza, transferencia y revisión visual/responsive.
