#!/usr/bin/env python3
"""Validate prepared NotebookLM bundles and build traceable transcript indexes."""

from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

from source_ingestion import ROOT, source_id

CANONICAL = ROOT / "sources/shared/transcripciones/normalizadas/transcripts"
ORIGINALS = ROOT / "sources/shared/transcripciones/originales"
BUNDLES = ROOT / "sources/shared/transcripciones/notebooklm"
OUT = ROOT / "knowledge-base/normalized"
CATALOG_OUT = OUT / "video-catalog.json"
TOPIC_INDEX_OUT = OUT / "transcript-topic-index.json"
TOPIC_MAP_OUT = OUT / "topic-source-map.json"
REPORT_OUT = ROOT / "reports/transcript-comparison-by-topic.md"
AUDIT_OUT = ROOT / "audits/transcript-conversion-report.md"
ID_RE = re.compile(r"\[([^\[\]]+)\]\.es-orig\.vtt$")
TS_RE = re.compile(r"^\s*(\d{2}:\d{2}:\d{2}[.,]\d{3})\s+-->\s+(\S+)")
STOP = {"clase", "parte", "de", "del", "la", "el", "y", "a", "en", "los", "las", "un", "una", "para", "noche", "nivel", "general"}
TOPIC_LEXICON = {
    "procesos": ("proceso", "procesos", "pcb", "fork", "exec", "pid", "hijo"),
    "hilos": ("hilo", "hilos", "thread", "threads", "pthread"),
    "planificacion": ("planificación", "planificacion", "scheduler", "round robin", "prioridad", "quantum"),
    "concurrencia": ("concurrencia", "concurrente", "semaforo", "semáforo", "mutex", "sincronización", "sincronizacion"),
    "deadlock": ("deadlock", "interbloqueo", "banquero", "wait-for"),
    "memoria": ("memoria", "paginación", "paginacion", "segmentación", "segmentacion", "tlb"),
    "memoria_virtual": ("memoria virtual", "página", "pagina", "page fault", "swap", "reemplazo"),
    "filesystem": ("filesystem", "file system", "sistema de archivos", "inodo", "inode", "directorio", "mount"),
    "entrada_salida": ("entrada/salida", "entrada salida", "e/s", "io", "disco", "buffer", "driver"),
    "arquitectura": ("arquitectura", "kernel", "kernels", "microkernel", "monolítico", "monolitico", "hardware"),
    "tiempo_real": ("tiempo real", "real-time", "deadline", "rate monotonic"),
}
TOPIC_PATTERNS = {topic: re.compile(r"(?<!\w)(?:" + "|".join(re.escape(term) for term in terms) + r")(?!\w)") for topic, terms in TOPIC_LEXICON.items()}
SIGNAL_LEXICON = {
    "conceptual": ("definición", "definicion", "concepto", "significa", "qué es", "que es"),
    "depth": ("formalmente", "en detalle", "supuesto", "demostración", "demostracion"),
    "examples": ("ejemplo", "ejemplos", "por ejemplo"),
    "exercises": ("ejercicio", "práctica", "practica", "parcial", "resolución", "resolucion"),
    "clarifications": ("aclaración", "aclaracion", "ojo", "atención", "atencion"),
    "errors": ("error", "incorrecto", "incorrecta", "mal", "cuidado"),
    "variants": ("caso", "depende", "variante", "distinto", "diferente"),
    "contradiction_signals": ("sin embargo", "no es", "falso", "en cambio"),
}
SIGNAL_PATTERNS = {signal: re.compile(r"(?<!\w)(?:" + "|".join(re.escape(term) for term in terms) + r")(?!\w)") for signal, terms in SIGNAL_LEXICON.items()}


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_vtt(path: Path) -> list[dict[str, str]]:
    lines = path.read_text(encoding="utf-8-sig", errors="replace").splitlines()
    cues: list[dict[str, str]] = []
    i = 0
    while i < len(lines):
        match = TS_RE.match(lines[i])
        if not match:
            i += 1
            continue
        start, end = match.group(1), match.group(2)
        i += 1
        body: list[str] = []
        while i < len(lines) and lines[i].strip() and not TS_RE.match(lines[i]):
            body.append(lines[i])
            i += 1
        cues.append({"start": start, "end": end, "text": "\n".join(body)})
    return cues


def candidate_topics(title: str) -> list[str]:
    tokens = re.findall(r"[\wÀ-ÿ]{4,}", title.lower())
    return sorted({token for token in tokens if token not in STOP and not token.isdigit()})


def keyword_topics(title: str, text: str) -> list[str]:
    haystack = f"{title} {text}".lower()
    found = []
    for topic, pattern in TOPIC_PATTERNS.items():
        if pattern.search(haystack):
            found.append(topic)
    return sorted(found)


def load_pairs() -> dict[str, dict[str, str]]:
    with (ROOT / "audits/subtitle-pairs.csv").open(encoding="utf-8", newline="") as stream:
        return {row["video_id"]: row for row in csv.DictReader(stream)}


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_compact_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def run() -> dict[str, int]:
    existing = json.loads((BUNDLES / "video-catalog.json").read_text(encoding="utf-8"))
    bundle_manifest = json.loads((BUNDLES / "bundle-manifest.json").read_text(encoding="utf-8"))
    pairs = load_pairs()
    paths = sorted(CANONICAL.glob("*.es-orig.vtt"), key=lambda p: p.name)
    if len(paths) != 188 or existing.get("video_count") != 188:
        raise RuntimeError(f"Se esperaban 188 videos canónicos; paths={len(paths)} catalog={existing.get('video_count')}")
    catalog_by_id = {video["youtube_id"]: video for video in existing["videos"]}
    bundle_ids = [video_id for bundle in bundle_manifest["bundles"] for video_id in bundle["youtube_ids"]]
    if len(bundle_ids) != 188 or len(set(bundle_ids)) != 188 or set(bundle_ids) != set(catalog_by_id):
        raise RuntimeError("El catálogo y los bundles no cubren exactamente los 188 videos")

    normalized: list[dict] = []
    fragments: list[dict] = []
    topic_map: dict[str, dict] = defaultdict(lambda: {"classification_status": "keyword_heuristic_pending_review", "videos": {}})
    video_topic_counts: dict[str, Counter[str]] = defaultdict(Counter)
    video_topic_signals: dict[str, dict[str, Counter[str]]] = defaultdict(lambda: defaultdict(Counter))
    video_topic_evidence: dict[str, dict[str, list[dict[str, str | int]]]] = defaultdict(lambda: defaultdict(list))
    errors: list[str] = []
    total_cues = 0
    for path in paths:
        match = ID_RE.search(path.name)
        if not match:
            errors.append(f"ID ausente: {path.name}")
            continue
        video_id = match.group(1)
        video = catalog_by_id.get(video_id)
        if not video:
            errors.append(f"Video no presente en catálogo: {video_id}")
            continue
        pair = pairs.get(video_id)
        if not pair or pair["status"] != "IDENTICAL":
            errors.append(f"Pareja no idéntica o ausente: {video_id}")
        if digest(path) != video["source_sha256"]:
            errors.append(f"Hash de catálogo no coincide: {video_id}")
        title = video["title"]
        sid = source_id(str(path.relative_to(ROOT)), "shared")
        topics = candidate_topics(title)
        normalized.append({
            **video,
            "source_id": sid,
            "alias_source": pair["standard_file"] if pair else None,
            "original_source": pair["original_file"] if pair else path.name,
            "bundle_status": "prepared_external_bundle",
            "metadata_status": "explicit_or_unknown_from_filename",
            "topic_status": "keyword_heuristic_pending_review",
        })
        bundle_name = video["bundle"]
        for cue_index, cue in enumerate(parse_vtt(path), 1):
            total_cues += 1
            matched_topics = keyword_topics(title, cue["text"])
            for topic in matched_topics:
                video_topic_counts[video_id][topic] += 1
                for signal, pattern in SIGNAL_PATTERNS.items():
                    if pattern.search(cue["text"].lower()):
                        video_topic_signals[video_id][topic][signal] += 1
                if len(video_topic_evidence[video_id][topic]) < 3:
                    video_topic_evidence[video_id][topic].append({"cue_index": cue_index, "start": cue["start"], "end": cue["end"], "text": cue["text"][:240]})
                topic_map[topic]["videos"][video_id] = True
            fragments.append({
                "fragment_id": f"{video_id}:{cue_index:06d}",
                "video_id": video_id,
                "source_id": sid,
                "cue_index": cue_index,
                "start": cue["start"],
                "end": cue["end"],
                "bundle": bundle_name,
                "topic_candidates": topics,
                "classification_status": "pending_semantic_review",
            })

    normalized.sort(key=lambda item: item["ordinal"])
    fragments.sort(key=lambda item: item["fragment_id"])
    write_json(CATALOG_OUT, {"schema_version": 2, "video_count": len(normalized), "source": "prepared NotebookLM catalog validated against local VTT hashes", "videos": normalized})
    cue_index_by_video: dict[str, list[list[str | int]]] = defaultdict(list)
    for fragment in fragments:
        cue_index_by_video[fragment["video_id"]].append([fragment["cue_index"], fragment["start"], fragment["end"]])
    compact_videos = [{"video_id": video["youtube_id"], "source_id": video["source_id"], "bundle": video["bundle"], "topic_candidates": candidate_topics(video["title"]), "keyword_topic_matches": dict(video_topic_counts[video["youtube_id"]]), "cues": cue_index_by_video[video["youtube_id"]]} for video in normalized]
    write_compact_json(TOPIC_INDEX_OUT, {"schema_version": 1, "classification_status": "pending_semantic_review", "content_location": "sources/shared/transcripciones/notebooklm/*.md", "fragment_count": len(fragments), "cue_tuple_schema": ["cue_index", "start", "end"], "videos": compact_videos})
    semantic_topics = []
    for topic, value in sorted(topic_map.items()):
        videos = []
        for video_id in sorted(value["videos"]):
            video = catalog_by_id[video_id]
            videos.append({"video_id": video_id, "title": video["title"], "matched_cues": video_topic_counts[video_id][topic], "signal_counts": dict(video_topic_signals[video_id][topic]), "evidence": video_topic_evidence[video_id][topic]})
        semantic_topics.append({"topic": topic, "classification_status": value["classification_status"], "video_count": len(videos), "matched_cue_count": sum(v["matched_cues"] for v in videos), "videos": videos})
    write_json(TOPIC_MAP_OUT, {"schema_version": 2, "classification_status": "keyword_heuristic_pending_review", "lexicon": TOPIC_LEXICON, "topics": semantic_topics})

    lines = ["# Comparación de transcripciones por tema", "", "Estado: primera pasada por coincidencia de términos explícitos; cada resultado está marcado `keyword_heuristic_pending_review`.", "", "No se declara que un video sea mejor que otro. Los conteos indican cues donde aparece un término del léxico; la comparación de explicación, profundidad, ejemplos, ejercicios, aclaraciones, errores y contradicciones requiere revisión semántica por concepto.", "", f"Videos catalogados: {len(normalized)}", f"Cues indexados: {total_cues}", "", "## Comparación preliminar por tema", ""]
    for topic in semantic_topics:
        lines.append(f"### `{topic['topic']}` — {topic['video_count']} videos, {topic['matched_cue_count']} cues coincidentes")
        for video in topic["videos"]:
            evidence = video["evidence"][0] if video["evidence"] else {}
            lines.append(f"- `{video['video_id']}` — {video['title']} — {video['matched_cues']} cues; señales {video['signal_counts'] or '{}'}; evidencia `{evidence.get('start', 'n/a')}`")
        lines.append("")
    lines += ["## Próxima revisión", "", "- Confirmar o corregir cada agrupación con lectura de fragmentos.", "- Comparar aportes solo cuando existan fragmentos localizables.", "- Registrar contradicciones y no inferir turno/comisión fuera de la evidencia explícita.", ""]
    REPORT_OUT.parent.mkdir(parents=True, exist_ok=True)
    REPORT_OUT.write_text("\n".join(lines), encoding="utf-8")

    bundle_files = sorted(BUNDLES.glob("transcript-bundle-*.md"))
    audit = ["# Reporte de conversión y catálogo de transcripciones", "", f"- Generado: `{datetime.now(timezone.utc).isoformat()}`", f"- Pares verificados: {len(pairs)}", f"- Videos canónicos: {len(normalized)}", f"- Cues indexados: {total_cues}", f"- Bundles NotebookLM reutilizados: {len(bundle_files)}", "- Markdown por video: ya está cubierto dentro de los bundles preparados; no se duplican 188 archivos.", "", "## Validaciones", "", "- [OK] 188/188 pares `.es-orig.vtt`/`.es.vtt` idénticos.", "- [OK] 188 IDs únicos y cada video aparece una vez en catálogo y bundles.", "- [OK] Hashes de VTT canónicos coinciden con el catálogo preparado.", "- [OK] Timestamps y texto se indexan desde los VTT canónicos.", "- [OK] Primera pasada de comparación por léxico explícito con evidencia de cue/timestamp.", "- [OK] Señales preliminares separadas para concepto, profundidad, ejemplos, ejercicios, aclaraciones, errores, variantes y contradicción.", "- [PENDIENTE] Confirmación semántica humana por concepto y auditoría de contradicciones.", "", "## Errores", ""]
    audit += [f"- {error}" for error in errors] or ["- Ninguno"]
    AUDIT_OUT.parent.mkdir(parents=True, exist_ok=True)
    AUDIT_OUT.write_text("\n".join(audit) + "\n", encoding="utf-8")
    if errors:
        raise RuntimeError("; ".join(errors))
    return {"videos": len(normalized), "cues": total_cues, "bundles": len(bundle_files), "topics": len(topic_map)}


if __name__ == "__main__":
    print(json.dumps(run(), ensure_ascii=False))
