# Validación de salidas NotebookLM

Estado: auxiliar; no se promovieron resúmenes a fuente primaria.

## Reportes recibidos

| Reporte | Líneas | Bytes | SHA-256 | Referencias explícitas |
|---|---:|---:|---|---:|
| `reports/notebooklm/raw/Arquetipos finales.md` | 149 | 13713 | `4d74c94b20563c2b9a716b8d53c962e6becdcb43104196240b08663857065007` | 35 |
| `reports/notebooklm/raw/Inventario de contenidos de la cátedra.md` | 73 | 17885 | `a5d476a929a6c0b0ed2c88014760a1d33df5b4ec4d5ec53f37a61dc0877aa960` | 33 |
| `reports/notebooklm/raw/corpus de clases.md` | 274 | 27194 | `1ad6effce98781870a791cdd8ef076a52a57c7bb5dc71673c2e7ff55bca983bf` | 47 |

## Resultado

Se resolvieron `46` referencias contra fuentes locales con localizador. Quedaron `69` referencias pendientes; no se incorporaron al índice como evidencia primaria.

| Clasificación | Cantidad |
|---|---:|
| `verified_primary` | 46 |
| `corroborated` | 0 |
| `single_source` | 0 |
| `conflicting` | 0 |
| `pending_review` | 69 |
| `external_only` | 0 |

## Criterio

`Video N` se enlaza al ordinal del catálogo y conserva timestamp cuando aparece. Un final con fecha explícita se enlaza al PDF local y conserva página física cuando aparece. Las citas numéricas internas de NotebookLM, referencias genéricas como `finales.pdf` y afirmaciones sin localizador quedan `pending_review`. No se modificaron los índices existentes ni ninguna fuente original.

## Pendientes

- Revisar manualmente las citas internas `1–52` y las referencias genéricas para asociarlas a `source_id` y localizador físico.
- Revisar afirmaciones conceptuales y contradicciones antes de usarlas para curación o generación de contenido.
