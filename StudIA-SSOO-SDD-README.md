# StudIA-Sistemas Operativos — SDD Kit

Kit de especificaciones y prompts para desarrollar el curso de Sistemas Operativos sobre la instancia existente de StudIA.

## Ubicación del proyecto

- Proyecto: `~/Documents/UTN/SSOO/StudIA-SSOO`
- Plantilla original: `~/Documents/UTN/StudIA-Neutral` (solo referencia; no modificar)
- Transcripciones descargadas originalmente: `~/Documents/UTN/SSOO/transcripts`
- Transcripciones copiadas al proyecto: `sources/shared/transcripciones/originales/`
- Transcripciones canónicas de trabajo: `sources/shared/transcripciones/normalizadas/transcripts/` (verificar que el script se haya ejecutado)

## Instalación del kit

Descomprimí este ZIP dentro de `StudIA-SSOO`, sin reemplazar archivos existentes:

```bash
PROJECT="$HOME/Documents/UTN/SSOO/StudIA-SSOO"
unzip -n "$HOME/Downloads/StudIA-SSOO-SDD-Kit.zip" -d "$PROJECT"
```

Si el ZIP está en otra ubicación, reemplazá la ruta. La opción `-n` evita sobrescribir archivos existentes.

El kit agrega `specs/`, `prompts/` y `SDD-KIT-README.md`. No reemplaza `CLAUDE.md`, `AGENTS.md`, `PROTOCOLOS.md`, `app/`, `apuntes/` ni otros archivos de StudIA.

## Cómo empezar

1. Abrí Terminal en la carpeta del proyecto:
   ```bash
   cd "$HOME/Documents/UTN/SSOO/StudIA-SSOO"
   claude
   ```
2. En la primera sesión, pedile a Claude que lea `specs/MASTERPROMPT.md` y `specs/00-project-constitution.md`.
3. Ejecutá los prompts de `prompts/claude/` en orden. Cada prompt indica qué artefactos SDD debe producir y qué gate necesita aprobación.
4. No saltees gates ni ejecutes prompts de implementación antes de aprobar las especificaciones correspondientes.

## Qué significa SDD en este proyecto

Cada cambio relevante pasa por:

1. **Specify:** problema, alcance, requisitos, criterios de aceptación y fuentes.
2. **Design:** arquitectura, contratos de datos, decisiones y archivos afectados.
3. **Tasks:** tareas pequeñas, ordenadas, comprobables y vinculadas a requisitos.
4. **Implement:** implementación limitada al alcance aprobado.
5. **Verify:** tests técnicos, auditoría académica, cobertura y evidencia.
6. **Accept:** aprobación humana antes de avanzar a la siguiente etapa.

No se considera terminada una feature porque Claude haya generado código. Debe satisfacer sus criterios de aceptación y dejar evidencia de validación.

## Estado inicial conocido — verificar antes de asumir

- StudIA-SSOO ya existe y está basada en StudIA-Neutral.
- La app se describió como React + TypeScript + Vite; Claude debe verificarlo en el código real.
- Existen `CLAUDE.md`, `AGENTS.md`, `PROTOCOLOS.md`, `LEEME.md`, `app/`, `apuntes/`, `audio/`, `studia-admin/` y `StudIA-Neutral.zip`.
- La estructura `sources/`, `knowledge-base/`, `audits/`, `specs/`, `reports/`, `scripts/` y `distribution/` fue creada o planificada. Claude debe inspeccionar qué existe realmente.
- El inventario compartido por Sofía mostraba 188 pares `.es-orig.vtt` / `.es.vtt`; un script de comparación informó que los 188 pares eran byte por byte idénticos. Mantener ambos archivos originales, pero usar como canónico `.es-orig.vtt` para procesamiento si la verificación local sigue confirmando identidad.
- Hay 188 IDs de video distintos en ese inventario. Videos distintos sobre un mismo tema NO son duplicados: conservarlos y comparar sus aportes.
- El inventario compartido mostraba 53 PDFs de finales, aunque el objetivo declarado es un banco de 55 finales. Reconciliar la diferencia antes de calcular estadísticas; no inventar ni dar por completo el banco.
- Los `.DS_Store` no son fuentes académicas y deben excluirse del corpus.
- Agus cursó Sistemas Operativos en otra facultad. Su cobertura y dominio son desconocidos; no etiquetarla como principiante sin diagnóstico.

## Reglas de seguridad del proyecto

- No borrar, renombrar ni modificar fuentes originales.
- No sobrescribir la plantilla original.
- No alterar `CLAUDE.md`, `AGENTS.md` o `PROTOCOLOS.md` sin inspeccionarlos y proponer un cambio puntual.
- No modificar la app antes de auditar su arquitectura y aprobar diseño/tareas.
- No asumir que las soluciones de finales son correctas: verificarlas y registrar su procedencia.
- No inventar fechas, turnos, clases, timestamps, algoritmos, respuestas ni citas.
- Ante contradicciones, registrar el conflicto; no resolverlo silenciosamente.
- Conservar páginas, timestamps y evidencia localizable.
- No incluir datos ni progreso personal de Sofía en la distribución para Agus.
- Sin backend ni sincronización en nube en la primera versión. Cada instalación tendrá progreso local propio.

## Orden de trabajo

Ver `specs/08-roadmap-and-gates.md` y la lista secuencial en `specs/MASTERPROMPT.md`.
