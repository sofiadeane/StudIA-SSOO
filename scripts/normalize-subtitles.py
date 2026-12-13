from pathlib import Path
import hashlib
import csv
import shutil
import re
import sys

SOURCE = Path("sources/shared/transcripciones/originales")
OUTPUT = Path("sources/shared/transcripciones/normalizadas/transcripts")
MANIFEST = Path("sources/shared/transcripciones/normalizadas/subtitle-manifest.csv")

pairs = []

for original in sorted(SOURCE.glob("*.es-orig.vtt")):
    base = original.name.removesuffix(".es-orig.vtt")
    alias = SOURCE / f"{base}.es.vtt"

    if not alias.exists():
        print(f"ERROR: falta pareja de {original.name}")
        sys.exit(1)

    original_bytes = original.read_bytes()
    alias_bytes = alias.read_bytes()

    hash_original = hashlib.sha256(original_bytes).hexdigest()
    hash_alias = hashlib.sha256(alias_bytes).hexdigest()

    if hash_original != hash_alias:
        print(f"ERROR: los archivos son diferentes: {base}")
        sys.exit(1)

    video_id_match = re.search(r"\[([A-Za-z0-9_-]{11})\]", base)
    video_id = video_id_match.group(1) if video_id_match else None

    canonical_name = f"{base}.es-orig.vtt"

    pairs.append({
        "video_id": video_id,
        "original_file": original.name,
        "alias_file": alias.name,
        "canonical_file": canonical_name,
        "sha256": hash_original,
        "status": "IDENTICAL"
    })

# No copiar nada hasta comprobar todos los pares.
OUTPUT.mkdir(parents=True, exist_ok=True)

for pair in pairs:
    source = SOURCE / pair["original_file"]
    destination = OUTPUT / pair["canonical_file"]

    if destination.exists():
        if destination.read_bytes() != source.read_bytes():
            print(f"ERROR: destino existente diferente: {destination}")
            sys.exit(1)
    else:
        shutil.copy2(source, destination)

MANIFEST.parent.mkdir(parents=True, exist_ok=True)

with MANIFEST.open("w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=pairs[0].keys())
    writer.writeheader()
    writer.writerows(pairs)

print("\n=== NORMALIZACIÓN COMPLETADA ===")
print(f"Videos procesados: {len(pairs)}")
print(f"Archivos de trabajo: {OUTPUT}")
print(f"Manifest: {MANIFEST}")
print("Archivos originales: sin modificaciones.")
