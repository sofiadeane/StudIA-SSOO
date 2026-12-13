# Feature Specification — faculty-crosswalk

- Estado: implemented-template / análisis bloqueado por falta de fuentes de Agus
- Owner: Sofía + Codex
- Fecha/versión: 2026-12-13 / G4-v1
- Related requirements: `prompts/claude/04-agus-faculty-crosswalk.md`, `specs/06-two-student-model.md`, `specs/02-source-of-truth-and-provenance.md`.

## Problema

Agus cursó Sistemas Operativos en otra facultad, pero no hay materiales en `sources/personal/agus/`; no se puede inferir cobertura, profundidad ni dominio desde su descripción.

## Objetivo

Definir un crosswalk auditable contra el currículum objetivo, dejando una plantilla lista para completar cuando Agus aporte programa, apuntes y evaluaciones. El análisis real queda bloqueado y no se fabrican equivalencias.

## Dimensiones

Cobertura de tema/subtema, profundidad/formalidad, terminología/notación, algoritmos/supuestos, tipos de ejercicios, formato/dificultad de evaluación, solapamientos, diferencias y contradicciones.

## Estados permitidos

`equivalent`, `partially_equivalent`, `different_depth`, `terminology_mismatch`, `not_covered_in_source`, `conflicting`, `unknown`.

`not_covered_in_source` significa únicamente que no aparece en el material recibido; no significa que Agus no lo sepa.

## Fuera de alcance

Diagnosticar dominio sin evaluación, modificar contenido común, personalizar el recorrido, incorporar fuentes externas no etiquetadas o asumir que Agus empieza desde cero.

## Criterios de aceptación

- Given `sources/personal/agus/` vacío, When se ejecuta G4, Then se genera solo una plantilla y una lista de faltantes.
- Given una futura fuente de Agus, When se incorpora, Then cada equivalencia apunta a fuente/localizador y estado permitido.
- Given ausencia de evidencia, When se compara un tema, Then queda `unknown` o `not_covered_in_source`, nunca una equivalencia inventada.

## Gate

La personalización y el crosswalk real requieren las fuentes de Agus y aprobación posterior.
