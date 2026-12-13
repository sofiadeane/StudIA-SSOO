#!/usr/bin/env python3
"""Build a traceable, page-localized exam bank from final PDFs."""

from __future__ import annotations

import csv
import hashlib
import json
import re
import shutil
import subprocess
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

from source_ingestion import ROOT, source_id

FINALS = ROOT / "sources/shared/finales"
OUT = ROOT / "knowledge-base/exams"
EXAMS = OUT / "exams.json"
QUESTIONS = OUT / "questions.jsonl"
ARCHETYPES = OUT / "exercise-archetypes.json"
TOPIC_INDEX = OUT / "question-topic-index.json"
STATS = OUT / "exam-statistics.json"
ANALYSIS = ROOT / "reports/exam-bank-analysis.md"
AUDIT = ROOT / "audits/exam-extraction-audit.md"
RECONCILIATION = ROOT / "audits/exam-count-reconciliation.md"
DATE_RE = re.compile(r"Final\s+(\d{4})-(\d{1,2})-(\d{1,2})", re.IGNORECASE)
QUESTION_RE = re.compile(r"^\s*(\d{1,2})\s*[\.)\-:]\s+(.*)$")
TOPIC_TERMS = {
    "procesos": ("proceso", "pcb", "fork", "exec", "pid"),
    "hilos": ("hilo", "thread", "pthread"),
    "planificacion": ("planificación", "planificacion", "scheduler", "round robin", "quantum"),
    "concurrencia": ("concurrencia", "semaforo", "semáforo", "mutex", "sincronización", "sincronizacion"),
    "deadlock": ("deadlock", "interbloqueo", "banquero"),
    "memoria": ("memoria", "paginación", "paginacion", "tlb", "segmentación", "segmentacion"),
    "filesystem": ("filesystem", "file system", "sistema de archivos", "inodo", "inode", "directorio"),
    "entrada_salida": ("entrada/salida", "entrada salida", "e/s", "disco", "driver"),
    "arquitectura": ("arquitectura", "kernel", "microkernel", "hardware"),
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def parse_date(filename: str) -> tuple[str | None, str, str | None]:
    match = DATE_RE.search(filename)
    if not match:
        return None, "unknown", None
    year, month, day = map(int, match.groups())
    if not 1 <= month <= 12 or not 1 <= day <= 31:
        return None, "ambiguous", match.group(0)
    return f"{year:04d}-{month:02d}-{day:02d}", "confirmed", match.group(0)


def find_pdftotext() -> str | None:
    candidates = [shutil.which("pdftotext"), "/Users/sofi/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/poppler/bin/pdftotext"]
    return next((candidate for candidate in candidates if candidate and Path(candidate).exists()), None)


def extract_pages(path: Path) -> tuple[list[str], list[str]]:
    executable = find_pdftotext()
    if not executable:
        return [], ["pdftotext no disponible"]
    try:
        result = subprocess.run([executable, "-layout", str(path), "-"], capture_output=True, text=True, check=True, timeout=90)
        return result.stdout.split("\f"), []
    except (OSError, subprocess.SubprocessError) as exc:
        return [], [f"pdftotext falló: {exc}"]


def topics_for(text: str) -> list[str]:
    lowered = text.lower()
    return sorted(topic for topic, terms in TOPIC_TERMS.items() if any(term in lowered for term in terms))


def split_questions(page_text: str) -> list[tuple[int | None, str]]:
    lines = page_text.splitlines()
    starts = [(index, int(match.group(1))) for index, line in enumerate(lines) if (match := QUESTION_RE.match(line))]
    if not starts:
        text = page_text.strip()
        return [(None, text)] if text else []
    questions = []
    for position, (start, number) in enumerate(starts):
        end = starts[position + 1][0] if position + 1 < len(starts) else len(lines)
        text = "\n".join(lines[start:end]).strip()
        questions.append((number, text))
    return questions


def atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f".{path.name}.tmp")
    temporary.write_text(text, encoding="utf-8")
    temporary.replace(path)


def run() -> dict[str, int]:
    pdfs = sorted((path for path in FINALS.glob("*.pdf") if path.is_file()), key=lambda path: path.name)
    records: list[dict] = []
    questions: list[dict] = []
    visual: list[dict] = []
    errors: list[dict] = []
    for exam_index, path in enumerate(pdfs, 1):
        relative = str(path.relative_to(ROOT))
        exam_id = source_id(relative, "shared")
        date, date_status, date_text = parse_date(path.name)
        pages, page_errors = extract_pages(path)
        for error in page_errors:
            errors.append({"source_id": exam_id, "path": relative, "error": error})
        question_ids: list[str] = []
        for page_number, page_text in enumerate(pages, 1):
            if not page_text.strip():
                visual.append({"source_id": exam_id, "path": relative, "page": page_number, "reason": "empty_or_unextractable_page"})
                continue
            if any(term in page_text.lower() for term in ("diagrama", "grafo", "gantt", "tabla", "figura")):
                visual.append({"source_id": exam_id, "path": relative, "page": page_number, "reason": "visual_structure_or_table_possible"})
            chunks = split_questions(page_text)
            for ordinal, (number, prompt) in enumerate(chunks, 1):
                question_id = f"{exam_id}:p{page_number:03d}:q{number if number is not None else f'o{ordinal:02d}'}"
                question_ids.append(question_id)
                questions.append({
                    "question_id": question_id,
                    "exam_id": exam_id,
                    "source_id": exam_id,
                    "source_path": relative,
                    "page": page_number,
                    "question_number": number,
                    "question_number_status": "detected" if number is not None else "unknown",
                    "section": "unknown",
                    "original_prompt": prompt,
                    "topic_ids": topics_for(prompt),
                    "skills": [],
                    "prerequisites": [],
                    "family_id": None,
                    "variant_of": [],
                    "solution": None,
                    "solution_provenance": None,
                    "solution_status": "missing",
                    "verification_status": "single_source",
                    "visual_review": any(item["source_id"] == exam_id and item["page"] == page_number for item in visual),
                })
        records.append({
            "exam_id": exam_id,
            "source_id": exam_id,
            "source_path": relative,
            "original_filename": path.name,
            "sha256": sha256(path),
            "size_bytes": path.stat().st_size,
            "date": date,
            "date_status": date_status,
            "date_evidence": date_text,
            "question_ids": question_ids,
            "extraction_status": "partial" if page_errors or any(item["source_id"] == exam_id for item in visual) else "complete",
        })
    records.sort(key=lambda record: record["source_path"])
    questions.sort(key=lambda question: question["question_id"])
    OUT.mkdir(parents=True, exist_ok=True)
    atomic_write(EXAMS, json.dumps({"schema_version": 1, "exam_count": len(records), "exams": records}, ensure_ascii=False, indent=2) + "\n")
    atomic_write(QUESTIONS, "".join(json.dumps(question, ensure_ascii=False) + "\n" for question in questions))
    archetypes = {"schema_version": 1, "status": "pending_manual_family_review", "families": []}
    atomic_write(ARCHETYPES, json.dumps(archetypes, ensure_ascii=False, indent=2) + "\n")
    topic_index = {"schema_version": 1, "status": "preliminary_keyword_topics", "topics": {}}
    for question in questions:
        for topic in question["topic_ids"]:
            topic_index["topics"].setdefault(topic, []).append(question["question_id"])
    atomic_write(TOPIC_INDEX, json.dumps(topic_index, ensure_ascii=False, indent=2) + "\n")
    years = Counter(record["date"][:4] for record in records if record["date"])
    sections = Counter(question["section"] for question in questions)
    topics = Counter(topic for question in questions for topic in question["topic_ids"])
    exams_by_topic = {topic: sum(topic in question["topic_ids"] for question in questions if question["exam_id"] == record["exam_id"]) > 0 for topic in topics for record in records}
    topic_exam_counts = {topic: sum(any(q["exam_id"] == record["exam_id"] and topic in q["topic_ids"] for q in questions) for record in records) for topic in topics}
    stats = {"schema_version": 1, "exam_count": len(records), "question_count": len(questions), "exams_by_year": dict(sorted(years.items())), "questions_by_section": dict(sections), "questions_by_topic": dict(topics), "exams_by_topic": topic_exam_counts, "family_count": 0, "notes": ["Topics are preliminary keyword matches; no probability is inferred."]}
    atomic_write(STATS, json.dumps(stats, ensure_ascii=False, indent=2) + "\n")
    analysis = ["# Análisis del banco histórico de finales", "", f"- PDFs encontrados: {len(records)}", f"- Preguntas heurísticas extraídas: {len(questions)}", f"- Años con fecha confirmada: {dict(sorted(years.items()))}", f"- Familias de ejercicios: pendientes de revisión manual (no se fusionaron preguntas).", "", "## Advertencia", "", "Las frecuencias describen el corpus observado y no predicen el próximo examen. Los temas son coincidencias preliminares de términos y requieren validación.", "", "## Temas preliminares", ""]
    analysis += [f"- `{topic}`: {count} preguntas en {topic_exam_counts[topic]} exámenes" for topic, count in sorted(topics.items())]
    atomic_write(ANALYSIS, "\n".join(analysis) + "\n")
    audit = ["# Auditoría de extracción del banco de finales", "", f"- PDFs: {len(records)}", f"- Preguntas: {len(questions)}", f"- Páginas con revisión visual: {len(visual)}", f"- Errores: {len(errors)}", "", "## Revisión visual pendiente", ""]
    audit += [f"- `{item['path']}` página {item['page']}: {item['reason']}" for item in visual] or ["- Ninguna"]
    audit += ["", "## Errores", ""]
    audit += [f"- `{item['path']}`: {item['error']}" for item in errors] if errors else ["- Ninguno"]
    atomic_write(AUDIT, "\n".join(audit) + "\n")
    reconciliation = ["# Reconciliación de cantidad de finales", "", "- Expectativa histórica: **55** PDFs.", f"- PDFs encontrados en `sources/shared/finales/`: **{len(records)}**.", "- `.DS_Store` excluidos del corpus.", "- Faltantes: **1** respecto de la expectativa; no se inventa ningún registro.", "- Estado: abierto; requiere confirmar con Sofía/material si existe un PDF no copiado o si la expectativa 55 era incorrecta.", ""]
    atomic_write(RECONCILIATION, "\n".join(reconciliation))
    return {"exams": len(records), "questions": len(questions), "visual": len(visual), "errors": len(errors)}


if __name__ == "__main__":
    print(json.dumps(run(), ensure_ascii=False))
