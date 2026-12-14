#!/usr/bin/env python3
"""Valida knowledge-base/exams/v2/*.json contra SCHEMA.md y el manifest. Sale con 1 si hay errores."""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
V2 = ROOT / "knowledge-base/exams/v2"
IMG = ROOT / "work/finales-img/index.json"
SEC = {"theory", "exercise", "other"}
TYPES = {"true_false", "multiple_choice", "open_theory", "exercise", "code"}
CONF = {"high", "medium", "low"}
DSTAT = {"confirmed_in_document", "from_filename", "unknown"}
PREF = {"theory": "T", "exercise": "E", "other": "X"}


def validate(path, expected):
    errs, warns = [], []
    try:
        d = json.load(open(path))
    except Exception as e:
        return [f"JSON inválido: {e}"], []
    sid = path.stem
    if d.get("exam_id") != sid: errs.append(f"exam_id != nombre de archivo ({d.get('exam_id')})")
    if expected and d.get("source_file") != expected["file"]: errs.append(f"source_file esperado {expected['file']!r}")
    if d.get("date_status") not in DSTAT: errs.append("date_status inválido")
    if d.get("date") is not None and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(d["date"])): errs.append("date no es ISO")
    qs = d.get("questions")
    if not isinstance(qs, list) or not qs:
        return errs + ["sin preguntas"], warns
    seen, npages = set(), len(expected["pages"]) if expected else None
    for q in qs:
        qid = q.get("qid", "?")
        if qid in seen: errs.append(f"qid duplicado {qid}")
        seen.add(qid)
        if q.get("section") not in SEC: errs.append(f"{qid}: section inválida"); continue
        if not re.fullmatch(re.escape(sid) + r":" + PREF[q["section"]] + r"\d+", qid): errs.append(f"{qid}: qid no sigue <exam_id>:{PREF[q['section']]}<n>")
        if q.get("type") not in TYPES: errs.append(f"{qid}: type inválido")
        if q.get("confidence") not in CONF: errs.append(f"{qid}: confidence inválida")
        st = (q.get("statement") or "").strip()
        if len(st) < 15: errs.append(f"{qid}: enunciado vacío o demasiado corto")
        if npages and not all(isinstance(p, int) and 1 <= p <= npages for p in q.get("pages", [])): errs.append(f"{qid}: páginas fuera de rango")
        if not q.get("pages"): errs.append(f"{qid}: sin pages")
        if q.get("confidence") == "low" and not q.get("notes"): errs.append(f"{qid}: confidence low sin notes")
        if q.get("has_figure") and not q.get("figure_note"): errs.append(f"{qid}: has_figure sin figure_note")
        if "?" in re.findall(r"\|\s*\?\s*(?=\|)", st) and q.get("confidence") == "high": warns.append(f"{qid}: celda '?' con confidence high")
        # tablas markdown: todas las filas con el mismo nº de columnas
        for block in re.findall(r"(?:^\|.*\|[ \t]*\n?)+", st + "\n" + "\n".join(p.get("statement", "") for p in q.get("parts", [])), re.M):
            rows = [r for r in block.strip().split("\n") if r.strip()]
            counts = {r.count("|") for r in rows if not re.fullmatch(r"[|\s:-]+", r)}
            if len(counts) > 1: errs.append(f"{qid}: tabla con filas de distinto ancho")
        for p in q.get("parts", []):
            if not p.get("label") or not (p.get("statement") or "").strip(): errs.append(f"{qid}: inciso vacío")
    return errs, warns


def main():
    idx = {x["source_id"]: x for x in json.load(open(IMG))} if IMG.exists() else {}
    only = set(sys.argv[1:])
    files = {p.stem: p for p in V2.glob("src-*.json")}
    total_err = total_q = 0
    missing = [s for s in idx if s not in files and (not only or s in only)]
    for sid in sorted(files):
        if only and sid not in only: continue
        errs, warns = validate(files[sid], idx.get(sid))
        total_q += len(json.load(open(files[sid])).get("questions", [])) if not errs or True else 0
        for e in errs: print(f"ERROR {sid}: {e}")
        for w in warns: print(f"warn  {sid}: {w}")
        total_err += len(errs)
    print(f"\n{len(files)} archivos, {total_q} preguntas, {total_err} errores, {len(missing)} finales sin transcribir")
    if missing and not only: print("faltan:", ", ".join(m for m in missing[:10]), "..." if len(missing) > 10 else "")
    sys.exit(1 if total_err else 0)

main()
