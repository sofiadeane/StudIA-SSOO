#!/usr/bin/env python3
"""Build the auditable G3 curriculum map from existing local derivatives."""
from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "knowledge-base/extracted/source-manifest.json"
CATALOG = ROOT / "knowledge-base/normalized/video-catalog.json"
TOPIC_MAP = ROOT / "knowledge-base/normalized/topic-source-map.json"
EXAMS = ROOT / "knowledge-base/exams/exams.json"
QUESTIONS = ROOT / "knowledge-base/exams/questions.jsonl"
NOTEBOOKLM = ROOT / "knowledge-base/normalized/notebooklm-evidence-index.json"

PROGRAM_SOURCE_ID = "src-565ee8e5448b0d068e4af256"

UNITS = [
    (1, "Introducción a los Sistemas Operativos", 2, "high", [
        ("conceptos-y-funciones", "Conceptos, funciones y tipos de sistemas operativos", "arquitectura", [], ["sistema operativo", "kernel", "servicio"]),
        ("interrupciones-y-syscalls", "Interrupciones, modos usuario/kernel y syscalls", "arquitectura", ["topic-01-conceptos-y-funciones"], ["interrupción", "interrupciones", "syscall", "modo usuario", "modo kernel"]),
        ("arquitecturas-de-kernel", "Arquitecturas de kernel y multiprocesamiento", "arquitectura", ["topic-01-interrupciones-y-syscalls"], ["kernel", "microkernel", "monolítico", "multiprocesador"]),
        ("tiempo-real-intro", "Introducción al procesamiento en tiempo real", "tiempo_real", ["topic-01-conceptos-y-funciones"], ["tiempo real", "deadline", "real-time"]),
    ]),
    (2, "De programa a procesos", 2, "high", [
        ("programas-procesos", "Programa, proceso y contexto de ejecución", "procesos", ["topic-01-conceptos-y-funciones"], ["programa", "proceso", "contexto"]),
        ("pcb-estados", "PCB, estados y ciclo de vida de procesos", "procesos", ["topic-02-programas-procesos"], ["pcb", "estado", "bloqueado", "ready"]),
        ("cambio-contexto", "Cambio de contexto, operaciones y tipos de procesos", "procesos", ["topic-02-pcb-estados"], ["cambio de contexto", "cpu bound", "i/o bound", "fork"]),
        ("hilos", "Hilos, implementación y estados", "hilos", ["topic-02-cambio-contexto"], ["hilo", "thread", "ult", "klt", "pthread"]),
    ]),
    (3, "Planificación de procesos y procesadores", 2, "high", [
        ("niveles-planificacion", "Niveles, política, mecanismo y criterios de planificación", "planificacion", ["topic-02-pcb-estados"], ["planificación", "planificacion", "scheduler"]),
        ("algoritmos-no-preemptive", "FCFS, SPF/SPN, prioridad y algoritmos no apropiativos", "planificacion", ["topic-03-niveles-planificacion"], ["fcfs", "spn", "sjf", "prioridad"]),
        ("algoritmos-preemptive", "Round Robin, VRR, SRT, HRRN y colas multinivel", "planificacion", ["topic-03-algoritmos-no-preemptive"], ["round robin", "quantum", "srt", "hrrn", "mlfq"]),
        ("planificacion-multiprocesadores", "Planificación de múltiples procesadores e hilos", "planificacion", ["topic-03-algoritmos-preemptive", "topic-02-hilos"], ["afinidad", "multiprocesador", "hilos"]),
    ]),
    (4, "Sincronización y Comunicación entre Procesos", 3, "high", [
        ("concurrencia", "Concurrencia, conflictos, precedencia y condiciones de Bernstein", "concurrencia", ["topic-02-programas-procesos"], ["concurrencia", "bernstein", "precedencia"]),
        ("region-critica", "Región crítica y espera activa", "concurrencia", ["topic-04-concurrencia"], ["región crítica", "peterson", "dekker", "espera activa"]),
        ("semaforos-monitores", "Semáforos, monitores y sincronización", "concurrencia", ["topic-04-region-critica"], ["semáforo", "semaforo", "monitor", "mutex"]),
        ("ipc-productor-consumidor", "IPC, mensajes y productor-consumidor", "concurrencia", ["topic-04-semaforos-monitores"], ["ipc", "mensaje", "productor", "consumidor"]),
        ("deadlocks", "Deadlocks, grafos de recursos y estrategias", "deadlock", ["topic-04-semaforos-monitores"], ["deadlock", "interbloqueo", "banquero", "coffman"]),
    ]),
    (5, "Administración de Memoria", 3, "high", [
        ("memoria-principal", "Memoria principal, asignación particionada y buddy system", "memoria", ["topic-02-programas-procesos"], ["memoria", "partición", "buddy"]),
        ("paginacion-segmentacion", "Paginación, segmentación y sistemas mixtos", "memoria", ["topic-05-memoria-principal"], ["paginación", "paginacion", "segmentación", "segmentacion"]),
        ("memoria-virtual", "Swapping, paginación por demanda y fallos de página", "memoria_virtual", ["topic-05-paginacion-segmentacion"], ["memoria virtual", "swap", "page fault"]),
        ("reemplazo-thrashing", "Conjunto residente, reemplazo, buffering y thrashing", "memoria_virtual", ["topic-05-memoria-virtual"], ["reemplazo", "thrashing", "sobrepaginación", "tlb"]),
    ]),
    (6, "Sistema de Gestión de Entrada / Salida", 4, "medium", [
        ("tecnicas-io", "E/S programada, por interrupciones y DMA", "entrada_salida", ["topic-01-interrupciones-y-syscalls"], ["e/s", "dma", "polling", "interrupciones"]),
        ("administrador-io", "Administrador de E/S, interfaces, velocidades y buffering", "entrada_salida", ["topic-06-tecnicas-io"], ["buffer", "driver", "controlador"]),
        ("discos-y-raid", "Planificación de HDD/SSD y niveles RAID", "entrada_salida", ["topic-06-administrador-io"], ["disco", "hdd", "ssd", "raid"]),
    ]),
    (7, "Sistema de Gestión de Archivos", 4, "high", [
        ("conceptos-filesystem", "Archivos, atributos, operaciones y estructura", "filesystem", ["topic-01-conceptos-y-funciones"], ["archivo", "filesystem", "file system"]),
        ("espacio-y-asignacion", "Espacio libre y métodos de asignación", "filesystem", ["topic-07-conceptos-filesystem"], ["espacio libre", "asignación", "fat", "inodo"]),
        ("directorios-y-acceso", "Directorios y métodos de acceso", "filesystem", ["topic-07-espacio-y-asignacion"], ["directorio", "acceso secuencial", "acceso directo"]),
        ("proteccion-archivos", "Protección de archivos y control de acceso", "filesystem", ["topic-07-directorios-y-acceso"], ["matriz de acceso", "acl", "propietario", "permisos"]),
    ]),
    (8, "Protección y Seguridad", 4, "medium", [
        ("seguridad-hardware-memoria", "Seguridad a nivel hardware y memoria", "seguridad", ["topic-01-interrupciones-y-syscalls"], ["seguridad", "protección", "privilegio"]),
        ("usuarios-autorizacion", "Usuarios, autenticación, autorización y permisos", "seguridad", ["topic-08-seguridad-hardware-memoria"], ["usuario", "autenticación", "autorización", "permisos"]),
        ("amenazas-hardening", "Escalamiento, buffer overflow y hardening", "seguridad", ["topic-08-usuarios-autorizacion"], ["escalamiento", "buffer overflow", "hardening", "firewall", "logging"]),
    ]),
    (9, "Fundamentos de virtualización", 4, "medium", [
        ("maquina-virtual-hypervisor", "Máquinas virtuales, hypervisors y motivaciones", "virtualizacion", ["topic-01-arquitecturas-de-kernel"], ["máquina virtual", "hypervisor", "virtualización"]),
        ("estrategias-virtualizacion", "Virtualización con/sin anfitrión y asistencia hardware/software", "virtualizacion", ["topic-09-maquina-virtual-hypervisor"], ["paravirtualización", "hardware", "anfitrión"]),
        ("contenedores", "Virtualización a nivel sistema operativo y contenedores", "virtualizacion", ["topic-09-estrategias-virtualizacion"], ["contenedor", "aislamiento"]),
    ]),
]

PAGE_BY_UNIT = {1: 2, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 4, 9: 4}


def load_questions():
    return [json.loads(line) for line in QUESTIONS.read_text(encoding="utf-8").splitlines() if line.strip()]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def topic_id(unit: int, slug: str) -> str:
    return f"topic-{unit:02d}-{slug}"


def classify(text: str, keywords: list[str]) -> bool:
    lowered = text.casefold()
    return any(keyword.casefold() in lowered for keyword in keywords)


def main() -> int:
    manifest = json.loads(MANIFEST.read_text())
    topic_map = json.loads(TOPIC_MAP.read_text())
    catalog = json.loads(CATALOG.read_text())
    exams = json.loads(EXAMS.read_text())
    questions = load_questions()
    notebooklm = json.loads(NOTEBOOKLM.read_text())
    exam_by_id = {e["exam_id"]: e for e in exams["exams"]}
    catalog_by_ordinal = {v["ordinal"]: v for v in catalog["videos"]}
    map_topics = {x["topic"]: x for x in topic_map.get("topics", [])}

    topics = []
    edges = []
    for unit_no, unit_name, page, importance, unit_topics in UNITS:
        for slug, name, key, prerequisites, keywords in unit_topics:
            tid = topic_id(unit_no, slug)
            prereq_ids = [p.replace("topic-01-", "topic-01-") for p in prerequisites]
            # Static prerequisite names above use unit-local shorthand; resolve to actual IDs.
            prereq_ids = [p if re.match(r"topic-\d{2}-", p) else p for p in prereq_ids]
            for prereq in prereq_ids:
                if prereq != tid:
                    edges.append((prereq, tid))
            map_entry = map_topics.get(key, {})
            video_count = int(map_entry.get("video_count", 0))
            matched_cues = int(map_entry.get("matched_cue_count", 0))
            exam_questions = sum(1 for q in questions if classify(q.get("original_prompt", ""), keywords))
            exam_count = len({q["exam_id"] for q in questions if classify(q.get("original_prompt", ""), keywords)})
            recent_questions = sum(1 for q in questions if (exam_by_id.get(q["exam_id"], {}).get("date") or "")[:4] in {"2024", "2025", "2026"} and classify(q.get("original_prompt", ""), keywords))
            evidence = [{"source_id": PROGRAM_SOURCE_ID, "locator_type": "pdf_page", "locator": f"página {page}", "evidence_kind": "direct", "verification_status": "verified_primary"}]
            if map_entry:
                videos = map_entry.get("videos", [])
                for video in videos[:3]:
                    catalog_video = next((v for v in catalog["videos"] if v["youtube_id"] == video.get("youtube_id")), None)
                    if catalog_video:
                        evidence.append({"source_id": catalog_video["source_id"], "locator_type": "video_timestamp", "locator": f"timestamp {video.get('first_evidence_timestamp')}", "evidence_kind": "paraphrase", "verification_status": "pending_review"})
            if exam_questions:
                q = next(q for q in questions if classify(q.get("original_prompt", ""), keywords))
                evidence.append({"source_id": q["source_id"], "locator_type": "pdf_page", "locator": f"página {q['page']}", "evidence_kind": "assessment", "verification_status": q.get("verification_status", "single_source")})
            status = "supported_with_heuristic" if video_count or exam_questions else "program_only_pending_treatment"
            topics.append({
                "topic_id": tid, "unit_id": f"unit-{unit_no:02d}", "name": name, "scope": "program_required",
                "coverage_status": status, "prerequisite_topic_ids": prereq_ids, "evidence": evidence,
                "observed_assessment": {"question_count": exam_questions, "exam_count": exam_count, "recent_question_count_2024_2026": recent_questions, "status": "keyword_heuristic_pending_review" if exam_questions else "not_observed"},
                "observed_teaching": {"video_count": video_count, "matched_cue_count": matched_cues, "status": map_entry.get("classification_status", "not_observed")},
                "notes": ["La ausencia de coincidencia no prueba ausencia de enseñanza."] if not (video_count or exam_questions) else ["Conteos de transcripciones y preguntas son heurísticos y requieren revisión semántica."],
            })

    unit_records = []
    for unit_no, unit_name, page, importance, _ in UNITS:
        unit_records.append({"unit_id": f"unit-{unit_no:02d}", "order": unit_no, "name": unit_name, "program_locator": f"página {page}", "program_source_id": PROGRAM_SOURCE_ID, "topics": [t["topic_id"] for t in topics if t["unit_id"] == f"unit-{unit_no:02d}"], "curricular_importance": importance})

    curriculum = {"schema_version": 1, "status": "implemented_pending_human_acceptance", "source_policy": "program scope; faculty treatment; exams observed assessment; NotebookLM auxiliary", "program_source_id": PROGRAM_SOURCE_ID, "input_hashes": {str(p.relative_to(ROOT)): sha256(p) for p in (MANIFEST, CATALOG, TOPIC_MAP, EXAMS, QUESTIONS, NOTEBOOKLM)}, "units": unit_records, "topics": topics, "prerequisite_edges": [{"from": a, "to": b, "justification": "dependencia conceptual declarada en el diseño G3"} for a, b in edges], "conflicts": ["conflict-exam-count", "conflict-heuristic-classification", "conflict-notebooklm-pending"], "assumptions": ["Los tópicos son unidades curriculares de trabajo, no equivalen todavía a módulos de la app.", "Los conteos históricos no predicen el próximo examen."]}
    out = ROOT / "knowledge-base/taxonomy/topic-taxonomy.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(curriculum, ensure_ascii=False, indent=2, sort_keys=True) + "\n")

    coverage_path = ROOT / "audits/coverage-matrix.csv"
    with coverage_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["unit_id", "unit_name", "topic_id", "topic_name", "program_required", "program_source_id", "program_locator", "coverage_status", "teaching_evidence", "assessment_evidence", "notes"])
        writer.writeheader()
        for t in topics:
            unit = next(u for u in unit_records if u["unit_id"] == t["unit_id"])
            writer.writerow({"unit_id": t["unit_id"], "unit_name": unit["name"], "topic_id": t["topic_id"], "topic_name": t["name"], "program_required": "yes", "program_source_id": PROGRAM_SOURCE_ID, "program_locator": unit["program_locator"], "coverage_status": t["coverage_status"], "teaching_evidence": t["observed_teaching"]["status"], "assessment_evidence": t["observed_assessment"]["status"], "notes": "low/no observed frequency is not curricular exclusion" if t["coverage_status"] == "program_only_pending_treatment" else "heuristic evidence pending semantic review"})

    priority_rows = []
    for t in topics:
        unit = next(u for u in unit_records if u["unit_id"] == t["unit_id"])
        q = t["observed_assessment"]["question_count"]
        recent = t["observed_assessment"]["recent_question_count_2024_2026"]
        priority_rows.append({"topic_id": t["topic_id"], "topic_name": t["name"], "curricular_importance": unit["curricular_importance"], "historical_recurrence": "observed" if q else "not_observed", "historical_question_count": q, "recent_recurrence_2024_2026": "observed" if recent else "not_observed", "recent_question_count": recent, "archetype_diversity": "pending_manual_family_review", "complexity": "high" if len(t["prerequisite_topic_ids"]) >= 2 or any(x in t["name"].lower() for x in ("algoritmos", "memoria", "deadlock", "paginación", "planificación")) else "medium", "prerequisite_dependency": "high" if t["prerequisite_topic_ids"] else "foundational", "justification": "La prioridad orienta secuenciación y esfuerzo; no estima probabilidad de examen. Dimensiones separadas y trazables al programa y a conteos heurísticos."})
    priority_path = ROOT / "audits/priority-matrix.csv"
    with priority_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(priority_rows[0]))
        writer.writeheader(); writer.writerows(priority_rows)

    conflicts = [
        {"conflict_id": "conflict-exam-count", "status": "open", "dimension": "inventory", "description": "El programa de trabajo esperaba 55 finales; el corpus local contiene 54 PDFs.", "evidence": "knowledge-base/exams/exam-statistics.json; reports/exam-bank-analysis.md", "action": "reconciliar con Sofía/material antes de declarar serie completa"},
        {"conflict_id": "conflict-heuristic-classification", "status": "pending_review", "dimension": "semantic", "description": "La clasificación de transcripciones y temas del banco usa coincidencia de keywords.", "evidence": "knowledge-base/normalized/topic-source-map.json; reports/transcript-comparison-by-topic.md", "action": "revisión semántica por concepto"},
        {"conflict_id": "conflict-notebooklm-pending", "status": "pending_review", "dimension": "provenance", "description": "69 referencias NotebookLM no tienen source_id/localizador local resoluble.", "evidence": "knowledge-base/normalized/notebooklm-evidence-index.json", "action": "resolver manualmente o mantener como auxiliar"},
        {"conflict_id": "conflict-families", "status": "pending_review", "dimension": "assessment", "description": "Las familias de ejercicios todavía no tienen revisión manual.", "evidence": "knowledge-base/exams/exercise-archetypes.json", "action": "revisar variantes sin eliminar preguntas"},
    ]
    with (ROOT / "audits/source-conflicts.csv").open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(conflicts[0])); writer.writeheader(); writer.writerows(conflicts)

    graph = ["graph TD"]
    for a, b in edges: graph.append(f"  {a.replace('-', '_')}[{a}] --> {b.replace('-', '_')}[{b}]")
    (ROOT / "reports/prerequisite-graph.mmd").write_text("\n".join(graph) + "\n")

    covered = sum(t["coverage_status"] == "supported_with_heuristic" for t in topics)
    course_lines = ["# Mapa curricular de Sistemas Operativos", "", "Estado: generado desde el programa oficial y derivados locales; pendiente de aceptación humana G3.", "", f"El mapa contiene {len(unit_records)} unidades y {len(topics)} temas. {covered} temas tienen evidencia docente/evaluativa heurística; el resto conserva cobertura obligatoria del programa y queda pendiente de tratamiento/evidencia adicional.", "", "## Criterio de prioridad", "", "Las dimensiones de importancia curricular, recurrencia histórica, recurrencia reciente, diversidad de arquetipos, complejidad y dependencia de prerrequisitos se mantienen separadas. La recurrencia describe el corpus observado y no predice el próximo examen.", "", "## Unidades", ""]
    for u in unit_records: course_lines.append(f"- **{u['unit_id']} — {u['name']}** ({len(u['topics'])} temas; programa, {u['program_locator']}; importancia curricular: {u['curricular_importance']})")
    course_lines += ["", "## Límites y pendientes", "", "- Seguridad y Virtualización permanecen en el mapa aunque tengan poca o ninguna coincidencia en el banco heurístico.", "- Las transcripciones, preguntas, familias y reportes NotebookLM requieren revisión semántica antes de convertirse en contenido pedagógico.", "- Ver `audits/source-conflicts.csv` y `audits/missing-or-uncertain-content.md`.", ""]
    (ROOT / "reports/course-map.md").write_text("\n".join(course_lines))

    missing = ["# Contenido faltante o incierto", "", "Estado: auditoría preliminar G3; no se interpreta ausencia de evidencia como ausencia curricular.", "", "## Temas con cobertura solo programática", ""]
    for t in topics:
        if t["coverage_status"] == "program_only_pending_treatment": missing.append(f"- `{t['topic_id']}` — {t['name']}: aparece en el programa, sin coincidencia suficiente en los índices heurísticos actuales.")
    missing += ["", "## Incertidumbres de las fuentes", "", "- El banco contiene 54 PDFs frente a una expectativa histórica de 55.", "- La extracción del banco y las transcripciones usa heurísticas; las familias de ejercicios están pendientes de revisión manual.", "- El índice NotebookLM conserva 69 referencias pendientes; no se usaron como evidencia primaria.", "- Las páginas/artefactos marcados `visual_review` en el manifest siguen requiriendo inspección visual.", "", "## Acción requerida", "", "Revisar conflictos y aceptar o corregir la taxonomía antes de generar módulos.", ""]
    (ROOT / "audits/missing-or-uncertain-content.md").write_text("\n".join(missing))
    print(json.dumps({"units": len(unit_records), "topics": len(topics), "edges": len(edges), "covered_with_heuristic": covered, "program_only": len(topics) - covered}, sort_keys=True))


if __name__ == "__main__":
    main()
