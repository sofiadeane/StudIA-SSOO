#!/usr/bin/env python3
"""Renderiza cada PDF de finales a PNG por página en work/finales-img/. Idempotente."""
import json, pathlib, sys
import pypdfium2 as pdfium

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "work" / "finales-img"
manifest = json.load(open(ROOT / "knowledge-base/extracted/source-manifest.json"))
items = manifest if isinstance(manifest, list) else manifest.get("sources", manifest.get("items", []))
by_path = {i.get("path") or i.get("relative_path"): i for i in items}
OUT.mkdir(parents=True, exist_ok=True)
index = []
for pdf in sorted((ROOT / "sources/shared/finales").glob("*.pdf")):
    rel = str(pdf.relative_to(ROOT))
    sid = (by_path.get(rel) or {}).get("source_id")
    doc = pdfium.PdfDocument(str(pdf))
    pages = []
    for i in range(len(doc)):
        f = OUT / f"{sid}_p{i+1:02d}.png"
        if not f.exists():
            doc[i].render(scale=1.6).to_pil().convert("RGB").save(f, optimize=True)
        pages.append(f.name)
    index.append({"source_id": sid, "file": pdf.name, "pages": pages})
json.dump(index, open(OUT / "index.json", "w"), indent=1, ensure_ascii=False)
print(len(index), "PDFs,", sum(len(x["pages"]) for x in index), "páginas;", sum(1 for x in index if not x["source_id"]), "sin source_id")
