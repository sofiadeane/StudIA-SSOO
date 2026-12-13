#!/usr/bin/env python3
"""Deterministic, non-destructive source inventory and extraction pipeline.

The source tree is read-only from this program's perspective. Derived files are
written under knowledge-base/ and audit reports under audits/.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "knowledge-base/extracted/source-manifest.json"
EXTRACTED = ROOT / "knowledge-base/extracted/sources"
NORMALIZED = ROOT / "knowledge-base/normalized"
INVENTORY = ROOT / "audits/source-inventory.csv"
REPORT = ROOT / "audits/source-extraction-report.md"
SCHEMA_VERSION = "source-manifest-v1"
EXTRACTOR_VERSION = "source-ingestion-v2"
EXCLUDED_NAMES = {".DS_Store", "Thumbs.db", "desktop.ini"}
EXCLUDED_DIRS = {"notebooklm"}
SUPPORTED = {".pdf", ".pptx", ".docx", ".vtt", ".srt"}


@dataclass(frozen=True)
class RootSpec:
    path: Path
    provenance: str


ROOTS = (
    RootSpec(ROOT / "sources/shared", "shared"),
    RootSpec(ROOT / "sources/personal", "personal"),
    RootSpec(ROOT / "sources/referencia", "referencia"),
)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def source_id(relative_path: str, provenance: str) -> str:
    key = f"{provenance}:{relative_path}".encode("utf-8")
    return "src-" + hashlib.sha256(key).hexdigest()[:24]


def is_excluded(path: Path) -> bool:
    return any(part in EXCLUDED_NAMES or part in EXCLUDED_DIRS or part.startswith("._") for part in path.parts)


def discover() -> list[tuple[Path, RootSpec]]:
    found: list[tuple[Path, RootSpec]] = []
    for spec in ROOTS:
        if not spec.path.exists():
            continue
        for path in spec.path.rglob("*"):
            if path.is_file() and not is_excluded(path):
                found.append((path, spec))
    return sorted(found, key=lambda pair: str(pair[0].relative_to(ROOT)))


def fmt(path: Path) -> str:
    return path.suffix.lower().lstrip(".") or "other"


def now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def atomic_write(path: Path, data: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def xml_text(element: ElementTree.Element) -> str:
    return " ".join("".join(element.itertext()).split())


def extract_vtt_srt(path: Path) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
    lines = path.read_text(encoding="utf-8-sig", errors="replace").splitlines()
    cues: list[dict[str, Any]] = []
    errors: list[str] = []
    visual: list[dict[str, Any]] = []
    i = 0
    cue_index = 0
    timestamp = re.compile(r"(?P<start>\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})\s*-->\s*(?P<end>\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3})")
    while i < len(lines):
        if not lines[i].strip() or lines[i].strip().upper() in {"WEBVTT", "1"}:
            i += 1
            continue
        match = timestamp.search(lines[i])
        if not match and i + 1 < len(lines):
            match = timestamp.search(lines[i + 1])
            if match:
                i += 1
        if not match:
            i += 1
            continue
        start, end = match.group("start"), match.group("end")
        i += 1
        text: list[str] = []
        while i < len(lines) and lines[i].strip():
            text.append(lines[i])
            i += 1
        cue_index += 1
        cues.append({"cue_index": cue_index, "start": start, "end": end, "text": "\n".join(text)})
    if not cues:
        errors.append("No se detectaron cues con timestamps válidos")
        visual.append({"reason": "subtitle_parse_empty"})
    return cues, errors, visual


def extract_pdf(path: Path) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
    pages: list[dict[str, Any]] = []
    errors: list[str] = []
    visual: list[dict[str, Any]] = []
    page_count = None
    try:
        info = subprocess.run(["pdfinfo", str(path)], capture_output=True, text=True, check=True, timeout=30)
        match = re.search(r"^Pages:\s+(\d+)", info.stdout, re.MULTILINE)
        page_count = int(match.group(1)) if match else None
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        errors.append(f"No se pudo obtener cantidad de páginas: {exc}")
    texts: list[str] | None = None
    try:
        import fitz  # type: ignore

        document = fitz.open(path)
        page_count = len(document)
        texts = [page.get_text("text") for page in document]
    except Exception as exc:  # optional dependency; partial extraction is explicit
        errors.append(f"Extractor PDF no disponible o falló: {type(exc).__name__}: {exc}")
    if texts is None:
        candidates = [
            shutil.which("pdftotext"),
            "/Users/sofi/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/poppler/bin/pdftotext",
        ]
        executable = next((candidate for candidate in candidates if candidate and Path(candidate).exists()), None)
        if executable:
            try:
                result = subprocess.run([executable, "-layout", str(path), "-"], capture_output=True, text=True, check=True, timeout=60)
                texts = result.stdout.split("\f")
                errors = [error for error in errors if "Extractor PDF no disponible" not in error]
            except (OSError, subprocess.SubprocessError) as exc:
                errors.append(f"Fallback pdftotext falló: {exc}")
    for number in range(1, (page_count or 0) + 1):
        text = texts[number - 1] if texts and number - 1 < len(texts) else ""
        pages.append({"page_number": number, "text": text})
        if not text.strip():
            visual.append({"page_number": number, "reason": "empty_or_unextractable_page"})
    if page_count is None:
        errors.append("No se pudo determinar la cantidad de páginas")
        visual.append({"reason": "pdf_requires_visual_inspection"})
    return pages, errors, visual


def extract_office(path: Path) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
    blocks: list[dict[str, Any]] = []
    errors: list[str] = []
    visual: list[dict[str, Any]] = []
    try:
        with zipfile.ZipFile(path) as archive:
            names = archive.namelist()
            if path.suffix.lower() == ".pptx":
                slide_names = sorted((n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)), key=lambda n: int(re.search(r"\d+", n).group()))
                namespace = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
                for number, name in enumerate(slide_names, 1):
                    root = ElementTree.fromstring(archive.read(name))
                    blocks.append({"slide_number": number, "text": " ".join(x.text or "" for x in root.findall(".//a:t", namespace))})
            else:
                root = ElementTree.fromstring(archive.read("word/document.xml"))
                namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
                for number, paragraph in enumerate(root.findall(".//w:body/w:p", namespace), 1):
                    blocks.append({"section_number": number, "text": xml_text(paragraph)})
    except Exception as exc:
        errors.append(f"Extracción Office falló: {type(exc).__name__}: {exc}")
        visual.append({"reason": "office_requires_visual_inspection"})
    if not blocks:
        errors.append("No se detectaron unidades estructurales")
        visual.append({"reason": "empty_office_extraction"})
    return blocks, errors, visual


def extract(path: Path, extension: str) -> tuple[list[dict[str, Any]], list[str], list[dict[str, Any]]]:
    if extension in {".vtt", ".srt"}:
        return extract_vtt_srt(path)
    if extension == ".pdf":
        return extract_pdf(path)
    if extension in {".pptx", ".docx"}:
        return extract_office(path)
    return [], [f"Formato no soportado: {extension or 'sin extensión'}"], []


def load_manifest() -> dict[str, Any]:
    if not MANIFEST.exists():
        return {"schema_version": SCHEMA_VERSION, "sources": []}
    try:
        return json.loads(MANIFEST.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {"schema_version": SCHEMA_VERSION, "sources": []}


def artifact_path(sid: str, digest: str) -> Path:
    return EXTRACTED / sid / f"{digest}.json"


def process() -> tuple[dict[str, Any], list[dict[str, Any]]]:
    previous = {x["source_id"]: x for x in load_manifest().get("sources", [])}
    records: list[dict[str, Any]] = []
    for path, spec in discover():
        relative = str(path.relative_to(ROOT))
        extension = path.suffix.lower()
        digest = sha256(path)
        sid = source_id(relative, spec.provenance)
        old = previous.get(sid)
        artifact = artifact_path(sid, digest)
        errors: list[str] = []
        visual: list[dict[str, Any]] = []
        status = "unsupported"
        change_status = "new"
        if extension in SUPPORTED and old and old.get("sha256") == digest and old.get("extractor_name") == EXTRACTOR_VERSION and old.get("artifacts"):
            old_status = old.get("extraction_status", "complete")
            status = "partial" if old_status == "unchanged" and (old.get("errors") or old.get("visual_review")) else ("complete" if old_status == "unchanged" else old_status)
            change_status = "unchanged"
            artifacts = old["artifacts"]
            errors = old.get("errors", [])
            visual = old.get("visual_review", [])
        elif extension in SUPPORTED:
            change_status = "changed" if old else "new"
            blocks, errors, visual = extract(path, extension)
            status = "partial" if errors or visual else "complete"
            payload = {"source_id": sid, "source_sha256": digest, "relative_path": relative, "format": fmt(path), "blocks": blocks}
            atomic_write(artifact, json.dumps(payload, ensure_ascii=False, indent=2) + "\n")
            artifacts = [{"path": str(artifact.relative_to(ROOT)), "kind": "extracted", "sha256": hashlib.sha256(json.dumps(payload, ensure_ascii=False, indent=2).encode()).hexdigest()}]
        else:
            artifacts = []
            errors = [f"Formato no soportado: {extension or 'sin extensión'}"]
            change_status = "unchanged" if old and old.get("sha256") == digest else ("changed" if old else "new")
        records.append({
            "source_id": sid,
            "relative_path": relative,
            "original_filename": path.name,
            "format": fmt(path),
            "size_bytes": path.stat().st_size,
            "sha256": digest,
            "provenance": spec.provenance,
            "extraction_status": status,
            "change_status": change_status,
            "metadata": {"extension": extension, "source_root": str(spec.path.relative_to(ROOT))},
            "extractor_name": EXTRACTOR_VERSION,
            "observed_at": now(),
            "artifacts": artifacts,
            "errors": errors,
            "visual_review": visual,
        })
    records.sort(key=lambda x: x["relative_path"])
    manifest = {"schema_version": SCHEMA_VERSION, "extractor_version": EXTRACTOR_VERSION, "generated_at": now(), "sources": records}
    return manifest, records


def write_outputs(manifest: dict[str, Any], records: list[dict[str, Any]]) -> None:
    atomic_write(MANIFEST, json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    INVENTORY.parent.mkdir(parents=True, exist_ok=True)
    fields = ["source_id", "relative_path", "original_filename", "format", "size_bytes", "sha256", "provenance", "extraction_status", "change_status", "error_count", "visual_review_count"]
    rows = [{**{key: record[key] for key in fields[:9]}, "error_count": len(record["errors"]), "visual_review_count": len(record["visual_review"])} for record in records]
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", newline="", delete=False, dir=INVENTORY.parent) as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
        temporary = stream.name
    os.replace(temporary, INVENTORY)
    counts: dict[str, int] = {}
    for record in records:
        counts[record["extraction_status"]] = counts.get(record["extraction_status"], 0) + 1
    errors = [record for record in records if record["errors"]]
    visual = [record for record in records if record["visual_review"]]
    lines = ["# Source extraction report", "", f"Generated: {manifest['generated_at']}", f"Schema: {SCHEMA_VERSION}", f"Extractor: {EXTRACTOR_VERSION}", "", "## Counts", "", f"- Input files included: {len(records)}", f"- Excluded system files: `.DS_Store`, `Thumbs.db`, `desktop.ini`, `._*`", *[f"- `{key}`: {value}" for key, value in sorted(counts.items())], "", "## Errors", ""]
    lines += [f"- `{r['relative_path']}`: {'; '.join(r['errors'])}" for r in errors] or ["- None"]
    lines += ["", "## Visual review pending", ""]
    lines += [f"- `{r['relative_path']}`: {json.dumps(r['visual_review'], ensure_ascii=False)}" for r in visual] or ["- None"]
    lines += ["", "## Safety", "", "Original source files are read-only inputs. Derived files are keyed by source ID and SHA-256; curated material is never overwritten by this pipeline.", ""]
    atomic_write(REPORT, "\n".join(lines))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Run inventory and fail if outputs would differ")
    args = parser.parse_args()
    manifest, records = process()
    if args.check:
        if not MANIFEST.exists():
            return 1
        current = json.loads(MANIFEST.read_text(encoding="utf-8"))
        def stable(value: Any) -> Any:
            if isinstance(value, dict):
                return {key: stable(item) for key, item in value.items() if key not in {"generated_at", "observed_at"}}
            if isinstance(value, list):
                return [stable(item) for item in value]
            return value
        return 0 if stable(current) == stable(manifest) else 1
    write_outputs(manifest, records)
    print(f"Inventoried {len(records)} files; manifest={MANIFEST}; report={REPORT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
