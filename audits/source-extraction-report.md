# Source extraction report

Generated: 2026-12-13T18:23:56+00:00
Schema: source-manifest-v1
Extractor: source-ingestion-v2

## Counts

- Input files included: 629
- Excluded system files: `.DS_Store`, `Thumbs.db`, `desktop.ini`, `._*`
- `complete`: 625
- `partial`: 3
- `unsupported`: 1

## Errors

- `sources/shared/transcripciones/normalizadas/subtitle-manifest.csv`: Formato no soportado: .csv

## Visual review pending

- `sources/personal/sofia/SSOO for dummies.pdf`: [{"page_number": 1, "reason": "empty_or_unextractable_page"}]
- `sources/shared/finales/Final 2022-08-02.pdf`: [{"page_number": 1, "reason": "empty_or_unextractable_page"}]
- `sources/shared/finales/Final 2023-02-14.pdf`: [{"page_number": 1, "reason": "empty_or_unextractable_page"}]

## Safety

Original source files are read-only inputs. Derived files are keyed by source ID and SHA-256; curated material is never overwritten by this pipeline.
