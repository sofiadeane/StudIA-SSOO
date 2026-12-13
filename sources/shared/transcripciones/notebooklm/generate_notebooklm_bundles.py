#!/usr/bin/env python3
"""Build deterministic NotebookLM Markdown bundles from canonical VTT files."""

from __future__ import annotations

import hashlib
import json
import re
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
SOURCE_DIR = ROOT / "sources/shared/transcripciones/normalizadas/transcripts"
OUTPUT_DIR = ROOT / "sources/shared/transcripciones/notebooklm"
MAX_WORDS = 350_000
MAX_BYTES = 150 * 1024 * 1024
ID_RE = re.compile(r"\[([^\[\]]+)\]\.es-orig\.vtt$")
TIMESTAMP_RE = re.compile(r"^\s*\d{2}:\d{2}:\d{2}[.,]\d{3}\s+-->\s+\S+")
INLINE_TAG_RE = re.compile(r"<[^>]*>")
INTERNAL_TIMESTAMP_RE = re.compile(r"\d{2}:\d{2}:\d{2}[.,]\d{3}")
CLASS_RE = re.compile(r"\bClase\s+(\d+)\b", re.IGNORECASE)
COMMISSION_RE = re.compile(r"\b(K\d+(?:[⧸/]\d+)+)\b", re.IGNORECASE)
TURN_RE = re.compile(r"\b(martes|miércoles|miercoles|jueves|viernes|lunes)\s+noche\b", re.IGNORECASE)


@dataclass
class Cue:
    timestamp: str
    text: str


@dataclass
class Video:
    source: Path
    video_id: str
    title: str
    cues: list[Cue]
    source_bytes: int
    source_sha256: str
    visible_text_sha256: str
    words: int


def visible_text(lines: list[str]) -> str:
    text = "\n".join(lines)
    text = INTERNAL_TIMESTAMP_RE.sub("", text)
    text = INLINE_TAG_RE.sub("", text)
    return text


def parse_vtt(path: Path) -> tuple[list[Cue], str]:
    raw = path.read_text(encoding="utf-8")
    lines = raw.splitlines()
    cues: list[Cue] = []
    i = 0
    while i < len(lines):
        if TIMESTAMP_RE.match(lines[i]):
            timestamp = lines[i].strip()
            i += 1
            text_lines: list[str] = []
            while i < len(lines) and lines[i].strip() and not TIMESTAMP_RE.match(lines[i]):
                text_lines.append(lines[i])
                i += 1
            cues.append(Cue(timestamp, visible_text(text_lines)))
        else:
            i += 1
    visible = "\n".join(c.text for c in cues)
    return cues, visible


def extract_video(path: Path) -> Video:
    match = ID_RE.search(path.name)
    if not match:
        raise ValueError(f"No se pudo extraer YouTube ID: {path.name}")
    video_id = match.group(1)
    title = path.name[: match.start()]
    cues, visible = parse_vtt(path)
    raw = path.read_bytes()
    return Video(
        source=path,
        video_id=video_id,
        title=title,
        cues=cues,
        source_bytes=len(raw),
        source_sha256=hashlib.sha256(raw).hexdigest(),
        visible_text_sha256=hashlib.sha256(visible.encode("utf-8")).hexdigest(),
        words=len(re.findall(r"\S+", visible)),
    )


def metadata(video: Video) -> dict:
    name = video.source.name
    class_match = CLASS_RE.search(video.title)
    commission_match = COMMISSION_RE.search(video.title)
    turn_match = TURN_RE.search(video.title)
    return {
        "comision": commission_match.group(1) if commission_match else None,
        "numero_clase": class_match.group(1) if class_match else None,
        "turno": turn_match.group(1).lower() + " noche" if turn_match else None,
        "evidencia": {
            "comision": name if commission_match else None,
            "numero_clase": name if class_match else None,
            "turno": name if turn_match else None,
        },
    }


def cue_markdown(cue: Cue) -> str:
    body = cue.text if cue.text else "<!-- cue sin texto visible -->"
    return f"{cue.timestamp}\n\n{body}\n"


def video_markdown(video: Video, ordinal: int) -> str:
    meta = metadata(video)
    lines = [
        f"## Video {ordinal:03d} — {video.title}",
        "",
        f"- YouTube ID: `{video.video_id}`",
        f"- Archivo original: `{video.source.name}`",
        f"- Comisión: {json.dumps(meta['comision'], ensure_ascii=False)}",
        f"- Número de clase: {json.dumps(meta['numero_clase'], ensure_ascii=False)}",
        f"- Turno: {json.dumps(meta['turno'], ensure_ascii=False)}",
        "",
        "### Transcripción",
        "",
    ]
    for cue in video.cues:
        lines.append(cue_markdown(cue))
    return "\n".join(lines).rstrip() + "\n"


def bundle_header(number: int, videos: list[tuple[Video, str]]) -> str:
    lines = [f"# Bundle de transcripciones {number:02d}", "", "## Índice", ""]
    for ordinal, (video, _) in enumerate(videos, 1):
        lines.append(
            f"{ordinal}. **{video.title}** — YouTube ID `{video.video_id}` "
            f"({video.words:,} palabras, {video.source_bytes:,} bytes fuente)"
        )
    return "\n".join(lines) + "\n\n"


def bundle_content(videos: list[tuple[Video, str]], number: int = 1) -> str:
    return bundle_header(number, videos) + "\n".join(x[1] for x in videos)


def markdown_word_count(content: str) -> int:
    return len(re.findall(r"\S+", content))


def make_bundles(videos: list[Video]) -> list[dict]:
    bundles: list[dict] = []
    current: list[tuple[Video, str]] = []
    current_words = 0
    current_bytes = 0
    for ordinal, video in enumerate(videos, 1):
        body = video_markdown(video, ordinal)
        projected = bundle_content(current + [(video, body)])
        projected_bytes = len(projected.encode("utf-8"))
        projected_words = markdown_word_count(projected)
        if current and (projected_words > MAX_WORDS or projected_bytes > MAX_BYTES):
            bundles.append({"videos": current, "words": current_words, "bytes": current_bytes})
            current = []
            current_words = 0
            current_bytes = 0
        current.append((video, body))
        current_content = bundle_content(current)
        current_words = markdown_word_count(current_content)
        current_bytes = len(current_content.encode("utf-8"))
        if current_words > MAX_WORDS or current_bytes > MAX_BYTES:
            raise ValueError(f"Video individual excede límites y requiere división: {video.source.name}")
    if current:
        bundles.append({"videos": current, "words": current_words, "bytes": current_bytes})
    return bundles


def write_json(path: Path, value: object) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    sources = sorted(SOURCE_DIR.glob("*.es-orig.vtt"), key=lambda p: p.name)
    if len(sources) != 188:
        raise RuntimeError(f"Se esperaban 188 fuentes canónicas, se encontraron {len(sources)}")
    videos = [extract_video(path) for path in sources]
    ids = [v.video_id for v in videos]
    if len(set(ids)) != len(ids):
        raise RuntimeError("Hay YouTube IDs duplicados")
    bundles = make_bundles(videos)
    for old in OUTPUT_DIR.glob("transcript-bundle-*.md"):
        old.unlink()
    for number, bundle in enumerate(bundles, 1):
        content = bundle_content(bundle["videos"], number)
        path = OUTPUT_DIR / f"transcript-bundle-{number:02d}.md"
        path.write_text(content, encoding="utf-8")
        bundle["filename"] = path.name
        bundle["bytes"] = path.stat().st_size
        bundle["words"] = markdown_word_count(content)
        if bundle["words"] > MAX_WORDS or bundle["bytes"] > MAX_BYTES:
            raise RuntimeError(f"Límite excedido: {path.name}")

    catalog = []
    for ordinal, video in enumerate(videos, 1):
        bundle = next(b for b in bundles if any(v.video_id == video.video_id for v, _ in b["videos"]))
        catalog.append({
            "ordinal": ordinal,
            "youtube_id": video.video_id,
            "title": video.title,
            "original_filename": video.source.name,
            "canonical_source": str(video.source.relative_to(ROOT)),
            "language": "es",
            **metadata(video),
            "source_sha256": video.source_sha256,
            "visible_text_sha256": video.visible_text_sha256,
            "cue_count": len(video.cues),
            "word_count": video.words,
            "source_bytes": video.source_bytes,
            "bundle": bundle["filename"],
        })
    write_json(OUTPUT_DIR / "video-catalog.json", {
        "schema_version": 1,
        "source_pattern": "*.es-orig.vtt",
        "video_count": len(catalog),
        "videos": catalog,
    })
    write_json(OUTPUT_DIR / "bundle-manifest.json", {
        "schema_version": 1,
        "limits": {"max_words": MAX_WORDS, "max_bytes": MAX_BYTES},
        "bundle_count": len(bundles),
        "video_count": len(videos),
        "bundles": [
            {"filename": b["filename"], "video_count": len(b["videos"]), "word_count": b["words"], "byte_count": b["bytes"],
             "youtube_ids": [v.video_id for v, _ in b["videos"]]}
            for b in bundles
        ],
    })
    generated_at = datetime.now(timezone.utc).isoformat()
    report = [
        "# Reporte de generación de bundles para NotebookLM", "", 
        f"- Generado: `{generated_at}`", "- Método: parser Python determinista, sin llamadas a modelos de IA.",
        "- Fuente canónica: `sources/shared/transcripciones/normalizadas/transcripts/*.es-orig.vtt`.",
        f"- Videos procesados: **{len(videos)}**.", f"- Bundles generados: **{len(bundles)}**.", "",
        "## Auditoría", "", 
        "- [OK] 188 archivos canónicos procesados.",
        "- [OK] YouTube IDs únicos.",
        "- [OK] Cada video aparece exactamente una vez en el catálogo y en un bundle.",
        "- [OK] Cada cue fue convertido conservando su timestamp; el texto visible se identifica por SHA-256 en el catálogo.",
        "- [OK] Nombres originales conservados.",
        f"- [OK] Todos los bundles están por debajo de {MAX_WORDS:,} palabras y {MAX_BYTES:,} bytes.", "",
        "## Bundles", "",
    ]
    for b in bundles:
        report.append(f"- `{b['filename']}`: {len(b['videos'])} videos, {b['words']:,} palabras, {b['bytes']:,} bytes.")
    report += ["", "## Criterios de metadatos", "", "Comisión y número de clase se informan únicamente cuando existe una coincidencia explícita en el nombre del archivo; en los demás casos se conserva `null`. El turno se informa por separado cuando el nombre contiene explícitamente un día seguido de `noche`."]
    (OUTPUT_DIR / "bundle-generation-report.md").write_text("\n".join(report) + "\n", encoding="utf-8")
    print(json.dumps({"videos": len(videos), "bundles": len(bundles), "output": str(OUTPUT_DIR)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
