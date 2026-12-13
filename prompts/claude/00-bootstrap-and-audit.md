# PROMPT 00 — Bootstrap y auditoría técnica (G0)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Auditar la instancia real `~/Documents/UTN/SSOO/StudIA-SSOO` antes de modificarla.

## Inspeccionar

- `CLAUDE.md`, `AGENTS.md`, `PROTOCOLOS.md`, `LEEME.md`.
- `app/` y su `package.json`.
- `app/src/course/`, `app/src/features/`, tipos, preferencias, persistencia, tests y build.
- `apuntes/`, `audio/`, `studia-admin/` como material y referencia.
- Carpetas `sources/`, `knowledge-base/`, `audits/`, `specs/`, `reports/`, `scripts/`, `distribution/`.
- La plantilla `~/Documents/UTN/StudIA-Neutral` solo en modo lectura si hace falta comparar.

## Prohibido en esta fase

No modificar código, configuración, documentación preexistente, fuentes ni estructura. No crear módulos. No ejecutar migraciones.

## Entregables SDD

Crear una feature `specs/features/g0-technical-audit/` con `spec.md`, `design.md` y `tasks.md`.

Después, generar `reports/00-technical-audit.md` con:

1. Arquitectura actual real.
2. Diagrama Mermaid de componentes y flujo de contenido/progreso.
3. Sistema de módulos y contratos de datos reales.
4. Features existentes y reutilizables.
5. Preferencias y configuración por materia.
6. Persistencia y modo portable/servidor.
7. Sistema de progreso: qué se almacena, dónde y cómo se separa.
8. Tests, scripts y comandos reales.
9. Procedimiento de build y distribución.
10. Limitaciones y riesgos.
11. Diferencias entre plantilla y copia actual si se inspeccionaron.
12. Propuesta de integración para contenido común y progreso individual.
13. Archivos que sería necesario modificar, con razones.

## Criterios de aceptación

- Cada observación técnica apunta a una ruta real.
- Se distinguen hechos observados de hipótesis.
- No se propone una reescritura innecesaria.
- No se modifica ningún archivo preexistente.
- Se entregan SPEC/DESIGN/TASKS para aprobación.

Detenete al terminar. Esperá aprobación de Sofía.
