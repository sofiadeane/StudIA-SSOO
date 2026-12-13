# PROMPT 14 — Empaquetar curso común para Agus (G9)

# Instrucción común

Leé `specs/MASTERPROMPT.md`, `specs/00-project-constitution.md` y los documentos relacionados antes de ejecutar esta tarea. Aplicá SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept. Usá las rutas reales del proyecto. No asumas que una tarea anterior terminó; inspeccioná el estado. No borres ni alteres fuentes originales. Si el prompt solicita diseño, detenete antes de implementar. Si solicita implementación, primero verificá que exista aprobación explícita y que las tareas correspondan al alcance aprobado.

## Objetivo

Generar un ZIP limpio de StudIA-SO para que Agus lo instale en su computadora y lo personalice con su propio Claude Code.

## Precondiciones

- Curso común validado.
- Tests y build aprobados.
- Perfil/progreso local separado.
- Lista de fuentes que se pueden compartir confirmada.

## Incluir

- App y dependencias declaradas necesarias para instalar/build.
- Módulos y contenido común aprobado.
- Taxonomía, banco y referencias necesarios para auditar el contenido.
- Documentación SDD/uso pertinente.
- Plantillas de perfil y prompt de personalización.
- Fuentes docentes/finales que la usuaria tenga derecho a compartir o extractos localizadores autorizados para uso académico privado.

## Excluir

- Progreso e historial de Sofía.
- Datos personales y perfil privado de Sofía.
- Apuntes privados de Sofía no autorizados para compartir.
- `.env`, tokens, secretos.
- `.git`, `node_modules`, caches y outputs temporales.
- archivos `.DS_Store`.

## SDD

Crear spec/design/tasks antes de implementar script de empaquetado. Documentar allowlist y denylist.

## Validación

- Auditar contenido ZIP.
- Comprobar ausencia de información privada.
- Extraer en carpeta temporal limpia.
- Instalar dependencias declaradas según README.
- Ejecutar tests/build.
- Probar arranque/portable.
- Calcular SHA-256 del ZIP.

## Salidas

- `distribution/StudIA-SO-Agus.zip`
- `distribution/README-AGUS.md`
- `distribution/PROMPT-PERSONALIZAR-AGUS.md`
- `distribution/package-manifest.json`
- `distribution/package-sha256.txt`
