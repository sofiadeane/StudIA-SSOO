# Tareas — Inventario e ingestión de fuentes (G1)

Estado: propuesta — no ejecutar hasta aprobación explícita.  
Orden SDD: Specify → Design → Tasks → aprobación → Implement → Verify → Accept.

## Gate 0 — prerequisitos verificados

- [x] Leer `specs/MASTERPROMPT.md` y `specs/00-project-constitution.md`.
- [x] Confirmar raíz `/Users/sofi/Documents/UTN/SSOO/StudIA-SSOO` y estado Git.
- [x] Confirmar existencia de `sources/**` y `audits/`.
- [x] Revisar `audits/source-inventory.txt`, `audits/source-checksums.sha256` y `audits/subtitle-pairs.csv`.
- [x] Confirmar 629 fuentes no-sistema, 54 finales compartidos, 564 VTT y 188 pares.
- [ ] Obtener aprobación explícita de esta propuesta.

## Implementación propuesta

- [x] Crear configuración de raíces, exclusiones, schema y versión de extractores.
- [x] Implementar descubrimiento ordenado y clasificación de procedencia.
- [x] Implementar SHA-256, identidad determinística y plan de cambios.
- [x] Implementar extractores por página/diapositiva/sección/timestamp.
- [x] Implementar registro de errores, extracción parcial y revisión visual.
- [x] Implementar publicación atómica y protección de material curado.
- [x] Generar `source-manifest.json`, `source-inventory.csv` y reporte Markdown.

## Tests mínimos

- [x] ID estable en segunda ejecución.
- [x] Hash correcto contra cálculo independiente.
- [x] Original sin cambios: 629/629 hashes sin diferencias.
- [x] Conteo de archivos de entrada/salida: 629 entradas, 628 artefactos extraídos y 1 formato no soportado.
- [x] Localizadores de página, diapositiva, sección y timestamp.
- [x] PDF con extracción parcial y páginas pendientes de inspección visual.
- [x] Reejecución idempotente: IDs y referencias de artefactos estables; segunda corrida marca sin cambios.
- [x] Exclusión de `.DS_Store` y archivos de sistema sin borrarlos.

## Verificación y aceptación

- [x] Ejecutar tests en un fixture aislado: 6/6.
- [x] Ejecutar una corrida sobre las fuentes reales después de la aprobación G1.
- [x] Comparar hashes pre/post de originales.
- [x] Revisar errores y lista visual pendiente.
- [x] Confirmar conteos y artefactos esperados.
- [ ] Obtener aceptación explícita de G1.
