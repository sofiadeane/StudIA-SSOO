# StudIA · plantilla neutral

Aplicación reutilizable para convertir el contenido de cualquier materia en un recorrido de estudio interactivo.

## Correr

```bash
npm install
npm run dev
npm test
npm run build
npm run serve
```

## Abrir en una Mac
- Sin instalar nada: `npm run portable` genera `dist-portable/index.html` (doble clic).
- Con instalación automática de dependencias: `../iniciar.command` (ver `../LEEME.md`).

## Dónde agregar una materia

- `../PROTOCOLOS.md`: preferencias, protocolos y registro de cada StudIA (leer primero).
- `src/course/preferences.ts`: tipos de ejercicio, definiciones formales, mini-repaso, sonidos, evaluación.
- `src/course/helpers.ts`: `fc()` para flashcards y `oral()` para preguntas a desarrollar.

- `src/course/model.ts`: modelo de datos y bloques disponibles.
- `src/course/modules/`: un archivo por módulo.
- `src/course/exams/`: evaluaciones y simulacros.
- `src/course/plan.ts`: planes de estudio.
- `src/course/coverage.ts`: matriz de cobertura.
- `src/course/generated/tp-snapshot.json`: snapshot opcional del trabajo práctico.
- `docs/curso/GUIA-AUTORES.md`: guía breve para cargar contenido.

La UI, el progreso persistente, los ejercicios, los planes, el glosario, la cobertura y la exploración opcional de un proyecto son independientes del tema académico.
