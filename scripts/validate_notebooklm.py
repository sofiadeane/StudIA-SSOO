#!/usr/bin/env python3
"""Validate NotebookLM reports without promoting them to primary sources."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT_DIR = ROOT / "reports/notebooklm/raw"
MANIFEST = ROOT / "knowledge-base/extracted/source-manifest.json"
CATALOG = ROOT / "knowledge-base/normalized/video-catalog.json"
OUT_INDEX = ROOT / "knowledge-base/normalized/notebooklm-evidence-index.json"
OUT_REPORT = ROOT / "reports/notebooklm-output-validation.md"

VIDEO_RE = re.compile(r"\bVideo\s+(\d+)\b", re.I)
TIME_RE = re.compile(r"\b(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\s*-\s*(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)?\b")
FINAL_DATE_RE = re.compile(r"Final(?:\s+variante[^(/]*)?\s+(\d{1,2})/(\d{1,2})/(\d{4})", re.I)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=ROOT)
    args = parser.parse_args()
    root = args.root.resolve()
    report_dir = root / "reports/notebooklm/raw"
    reports = sorted(p for p in report_dir.glob("*.md") if p.name != ".DS_Store")
    manifest = json.loads((root / "knowledge-base/extracted/source-manifest.json").read_text())
    catalog = json.loads((root / "knowledge-base/normalized/video-catalog.json").read_text())
    sources = {x["relative_path"]: x for x in manifest["sources"]}
    finals = {}
    for path, source in sources.items():
        m = re.search(r"Final (\d{4})-(\d{2})-(\d{2})\s*\.pdf$", path)
        if m:
            finals[(int(m.group(1)), int(m.group(2)), int(m.group(3)))] = source
    videos = {int(v["ordinal"]): v for v in catalog["videos"]}

    entries = []
    report_stats = []
    for report in reports:
        text = report.read_text(encoding="utf-8")
        found = 0
        for line_no, line in enumerate(text.splitlines(), 1):
            resolved_on_line = False
            for match in VIDEO_RE.finditer(line):
                found += 1
                ordinal = int(match.group(1))
                video = videos.get(ordinal)
                timestamp_match = TIME_RE.search(line[match.start():])
                timestamp = timestamp_match.group(0) if timestamp_match else None
                if video:
                    resolved_on_line = True
                    entries.append({
                        "evidence_id": hashlib.sha256(f"{report.relative_to(root)}:{line_no}:video:{ordinal}".encode()).hexdigest()[:20],
                        "classification": "verified_primary",
                        "report": str(report.relative_to(root)),
                        "line": line_no,
                        "reference": line.strip(),
                        "source_id": video["source_id"],
                        "source_path": video["canonical_source"],
                        "locator": {"kind": "timestamp", "video_ordinal": ordinal, "timestamp": timestamp},
                    })
                else:
                    entries.append({"evidence_id": hashlib.sha256(f"{report}:{line_no}:video:{ordinal}".encode()).hexdigest()[:20], "classification": "pending_review", "report": str(report.relative_to(root)), "line": line_no, "reference": line.strip(), "reason": f"Video {ordinal} no existe en el catálogo local"})
            for match in FINAL_DATE_RE.finditer(line):
                found += 1
                day, month, year = map(int, match.groups())
                source = finals.get((year, month, day))
                entry = {"evidence_id": hashlib.sha256(f"{report.relative_to(root)}:{line_no}:final:{year}-{month:02d}-{day:02d}".encode()).hexdigest()[:20], "report": str(report.relative_to(root)), "line": line_no, "reference": line.strip()}
                if source:
                    resolved_on_line = True
                    page = re.search(r"P[áa]g\.?\s*(\d+)", line, re.I)
                    entry.update({"classification": "verified_primary", "source_id": source["source_id"], "source_path": source["relative_path"], "locator": {"kind": "page", "page_number": int(page.group(1)) if page else None}})
                else:
                    entry.update({"classification": "pending_review", "reason": "fecha de final no resuelta contra el manifest local"})
                entries.append(entry)
            if not resolved_on_line and re.search(r"finales?\.pdf|resumen\.pdf|programa|fuentes?|evidencia exacta|SSOO for dummies", line, re.I):
                found += 1
                entries.append({
                    "evidence_id": hashlib.sha256(f"{report.relative_to(root)}:{line_no}:unresolved".encode()).hexdigest()[:20],
                    "classification": "pending_review",
                    "report": str(report.relative_to(root)),
                    "line": line_no,
                    "reference": line.strip(),
                    "reason": "referencia NotebookLM sin source_id/localizador local resoluble",
                })
        report_stats.append({"path": str(report.relative_to(root)), "sha256": sha256(report), "bytes": report.stat().st_size, "lines": len(text.splitlines()), "explicit_references": found})

    entries.sort(key=lambda x: x["evidence_id"])
    counts = {k: sum(1 for e in entries if e["classification"] == k) for k in ("verified_primary", "corroborated", "single_source", "conflicting", "pending_review", "external_only")}
    index = {"schema_version": 1, "classification_policy": "NotebookLM es auxiliar; solo referencias locales explícitas entran como evidencia trazable", "reports": report_stats, "counts": counts, "evidence": entries}
    (root / OUT_INDEX.relative_to(ROOT)).parent.mkdir(parents=True, exist_ok=True)
    (root / OUT_INDEX.relative_to(ROOT)).write_text(json.dumps(index, ensure_ascii=False, indent=2, sort_keys=True) + "\n")
    lines = ["# Validación de salidas NotebookLM", "", "Estado: auxiliar; no se promovieron resúmenes a fuente primaria.", "", "## Reportes recibidos", "", "| Reporte | Líneas | Bytes | SHA-256 | Referencias explícitas |", "|---|---:|---:|---|---:|"]
    for s in report_stats:
        lines.append(f"| `{s['path']}` | {s['lines']} | {s['bytes']} | `{s['sha256']}` | {s['explicit_references']} |")
    lines += ["", "## Resultado", "", f"Se resolvieron `{counts['verified_primary']}` referencias contra fuentes locales con localizador. Quedaron `{counts['pending_review']}` referencias pendientes; no se incorporaron al índice como evidencia primaria.", "", "| Clasificación | Cantidad |", "|---|---:|"]
    for k, value in counts.items():
        lines.append(f"| `{k}` | {value} |")
    lines += ["", "## Criterio", "", "`Video N` se enlaza al ordinal del catálogo y conserva timestamp cuando aparece. Un final con fecha explícita se enlaza al PDF local y conserva página física cuando aparece. Las citas numéricas internas de NotebookLM, referencias genéricas como `finales.pdf` y afirmaciones sin localizador quedan `pending_review`. No se modificaron los índices existentes ni ninguna fuente original.", "", "## Pendientes", "", "- Revisar manualmente las citas internas `1–52` y las referencias genéricas para asociarlas a `source_id` y localizador físico.", "- Revisar afirmaciones conceptuales y contradicciones antes de usarlas para curación o generación de contenido.", ""]
    (root / OUT_REPORT.relative_to(ROOT)).write_text("\n".join(lines))
    print(json.dumps({"reports": len(reports), "evidence": len(entries), "counts": counts}, ensure_ascii=False, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
