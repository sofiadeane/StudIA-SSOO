# Reporte de generación de bundles para NotebookLM

- Generado: `2026-12-13T18:45:40.900775+00:00`
- Método: parser Python determinista, sin llamadas a modelos de IA.
- Fuente canónica: `sources/shared/transcripciones/normalizadas/transcripts/*.es-orig.vtt`.
- Videos procesados: **188**.
- Bundles generados: **32**.

## Auditoría

- [OK] 188 archivos canónicos procesados.
- [OK] YouTube IDs únicos.
- [OK] Cada video aparece exactamente una vez en el catálogo y en un bundle.
- [OK] Cada cue fue convertido conservando su timestamp; el texto visible se identifica por SHA-256 en el catálogo.
- [OK] Nombres originales conservados.
- [OK] Todos los bundles están por debajo de 350,000 palabras y 157,286,400 bytes.

## Bundles

- `transcript-bundle-01.md`: 6 videos, 323,079 palabras, 2,480,613 bytes.
- `transcript-bundle-02.md`: 6 videos, 313,333 palabras, 2,409,054 bytes.
- `transcript-bundle-03.md`: 8 videos, 337,210 palabras, 2,573,581 bytes.
- `transcript-bundle-04.md`: 9 videos, 338,297 palabras, 2,552,994 bytes.
- `transcript-bundle-05.md`: 5 videos, 303,748 palabras, 2,308,020 bytes.
- `transcript-bundle-06.md`: 6 videos, 305,566 palabras, 2,327,848 bytes.
- `transcript-bundle-07.md`: 6 videos, 344,053 palabras, 2,602,370 bytes.
- `transcript-bundle-08.md`: 8 videos, 290,419 palabras, 2,205,740 bytes.
- `transcript-bundle-09.md`: 6 videos, 293,043 palabras, 2,244,144 bytes.
- `transcript-bundle-10.md`: 7 videos, 316,409 palabras, 2,456,283 bytes.
- `transcript-bundle-11.md`: 7 videos, 336,278 palabras, 2,557,009 bytes.
- `transcript-bundle-12.md`: 6 videos, 307,148 palabras, 2,334,917 bytes.
- `transcript-bundle-13.md`: 5 videos, 324,607 palabras, 2,475,500 bytes.
- `transcript-bundle-14.md`: 9 videos, 337,864 palabras, 2,558,318 bytes.
- `transcript-bundle-15.md`: 6 videos, 345,187 palabras, 2,613,220 bytes.
- `transcript-bundle-16.md`: 10 videos, 345,167 palabras, 2,619,113 bytes.
- `transcript-bundle-17.md`: 6 videos, 310,938 palabras, 2,381,838 bytes.
- `transcript-bundle-18.md`: 4 videos, 290,528 palabras, 2,201,142 bytes.
- `transcript-bundle-19.md`: 3 videos, 255,479 palabras, 1,929,882 bytes.
- `transcript-bundle-20.md`: 3 videos, 298,562 palabras, 2,259,033 bytes.
- `transcript-bundle-21.md`: 5 videos, 337,156 palabras, 2,557,380 bytes.
- `transcript-bundle-22.md`: 4 videos, 310,198 palabras, 2,353,521 bytes.
- `transcript-bundle-23.md`: 4 videos, 309,651 palabras, 2,383,270 bytes.
- `transcript-bundle-24.md`: 3 videos, 282,434 palabras, 2,074,705 bytes.
- `transcript-bundle-25.md`: 5 videos, 337,219 palabras, 2,530,875 bytes.
- `transcript-bundle-26.md`: 3 videos, 324,314 palabras, 2,451,965 bytes.
- `transcript-bundle-27.md`: 6 videos, 295,657 palabras, 2,288,147 bytes.
- `transcript-bundle-28.md`: 8 videos, 311,002 palabras, 2,383,778 bytes.
- `transcript-bundle-29.md`: 4 videos, 341,339 palabras, 2,591,241 bytes.
- `transcript-bundle-30.md`: 6 videos, 335,961 palabras, 2,565,890 bytes.
- `transcript-bundle-31.md`: 11 videos, 342,456 palabras, 2,566,323 bytes.
- `transcript-bundle-32.md`: 3 videos, 95,416 palabras, 715,576 bytes.

## Criterios de metadatos

Comisión y número de clase se informan únicamente cuando existe una coincidencia explícita en el nombre del archivo; en los demás casos se conserva `null`. El turno se informa por separado cuando el nombre contiene explícitamente un día seguido de `noche`.
