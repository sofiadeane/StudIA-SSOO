# Guía de autoría de StudIA

La copia neutral conserva la mecánica de aprendizaje y deja un módulo de ejemplo para reemplazar.

## Flujo recomendado

1. Definí conceptos, prerrequisitos y resultados esperados.
2. Armá lecciones con intuición, teoría, ejemplo, práctica y síntesis.
3. Agregá ejercicios con feedback, pista y explicación.
4. Sumá evaluaciones y un plan con enlaces válidos.
5. Reemplazá las fuentes de ejemplo por las fuentes reales de la materia.

Todo el contenido vive en `src/course/`; los componentes no deberían conocer nombres concretos de una materia.

## Preferencias y protocolos

Antes de empezar, leé `../PROTOCOLOS.md` (en la raíz de la plantilla). Ahí están las variantes posibles: V/F, multiple choice o flashcards; definiciones formales; profundidad; ejemplos, analogías y diagramas; sonidos; evaluación escrita u oral. Cada una trae su protocolo de trabajo y el registro de cada StudIA ya armado.

- Configurá la materia en `src/course/preferences.ts`.
- Cargá flashcards con `fc()` y preguntas a desarrollar u orales con `oral()` (`src/course/helpers.ts`).
- Arrancá cada módulo con un bloque `review` (mini-repaso). Es obligatorio si `requireReview` está activado.
- Al terminar, agregá la entrada del StudIA al registro de `PROTOCOLOS.md`.
