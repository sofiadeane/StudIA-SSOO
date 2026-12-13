/**
 * Glosario y matriz de cobertura (trazabilidad
 * temario ↔ clases ↔ implementación ↔ curso).
 */
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allConcepts, getLesson, getModule, modules } from '../../course'
import { coverage } from '../../course/coverage'
import type { Priority } from '../../course/model'
import { useCourseProgress } from '../../learning/useCourse'
import { PageHeader, Pill, PriorityBadge } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { STATUS_LABEL, STATUS_TONE } from '../course/stage'
import s from './reference.module.css'

const norm = (x: string) =>
  x
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

export function GlossaryPage() {
  const [q, setQ] = useState('')
  const p = useCourseProgress()
  const status = useMemo(() => new Map(p.modules.flatMap((m) => m.concepts).map((c) => [c.concept.id, c.status])), [p])
  const list = allConcepts()
    .filter((c) => !q || norm(c.name + ' ' + c.definition).includes(norm(q)))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return (
    <div className={s.page}>
      <PageHeader kicker="Glosario" title="La terminología que vas a necesitar" lead="Definiciones y relaciones importantes de la materia." />
      <input className={s.search} type="search" placeholder="Buscar un término…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar en el glosario" />
      <dl className={s.glossary}>
        {list.map((c) => {
          const m = getModule(c.moduleId)
          const st = status.get(c.id) ?? 'sin-evidencia'
          return (
            <div key={c.id} className={s.term}>
              <dt>
                {c.name}
                <span className={s.termMeta}>
                  <Link to={`/modulo/${c.moduleId}`}>{m?.code}</Link>
                  <Pill tone={STATUS_TONE[st]}>{STATUS_LABEL[st]}</Pill>
                </span>
              </dt>
              <dd>
                <RichText text={c.definition} />
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

const PRIORITIES: Priority[] = ['fundamental', 'importante', 'complementario', 'contextual']

export function CoveragePage() {
  const [prio, setPrio] = useState<Priority | ''>('')
  const [q, setQ] = useState('')
  const rows = coverage.filter((r) => (!prio || r.priority === prio) && (!q || norm(r.topic + r.subtopics.join(' ')).includes(norm(q))))
  const missing = coverage.filter((r) => r.lessonIds.length === 0 || r.lessonIds.some((id) => !getLesson(id)))
  const counts = PRIORITIES.map((p) => [p, coverage.filter((r) => r.priority === p).length] as const)
  return (
    <div className={s.page}>
      <PageHeader
        kicker="Matriz de cobertura"
        title="Qué se enseñó, dónde, y dónde está en el curso"
        lead="Matriz editable para verificar que ningún tema de la materia quede afuera."
      />
      <div className={s.summary}>
        <span>
          <b>{coverage.length}</b> temas
        </span>
        {counts.map(([p, n]) => (
          <span key={p}>
            <PriorityBadge p={p} /> {n}
          </span>
        ))}
        <span>
          <b>{missing.length}</b> sin lección asignada
        </span>
        <span>
          <b>{modules.length}</b> módulos
        </span>
      </div>
      <div className={s.filters}>
        <input className={s.search} type="search" placeholder="Filtrar por tema…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrar temas" />
        <select value={prio} onChange={(e) => setPrio(e.target.value as Priority | '')} aria-label="Filtrar por prioridad">
          <option value="">Todas las prioridades</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Matriz de cobertura">
        <table className={s.table}>
          <thead>
            <tr>
              <th>Tema</th>
              <th>Subtemas</th>
              <th>Clases</th>
              <th>Profundidad</th>
              <th>Implementación</th>
              <th>TP</th>
              <th>Cómo se evaluaría</th>
              <th>Confianza</th>
              <th>Prioridad</th>
              <th>En el curso</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.topic}>
                <th scope="row">
                  {r.topic}
                  {r.notes && <small className={s.note}>{r.notes}</small>}
                </th>
                <td>{r.subtopics.join(' · ')}</td>
                <td>{r.classes.join(', ')}</td>
                <td>
                  <Pill tone={r.depth === 'alta' ? 'theory' : r.depth === 'media' ? 'relation' : 'neutral'}>{r.depth === 'mencion' ? 'mención' : r.depth}</Pill>
                </td>
                <td>
                  <RichText text={r.implementation} />
                </td>
                <td>
                  <RichText text={r.tp} />
                </td>
                <td>{r.evaluation}</td>
                <td>{r.confidence}</td>
                <td>
                  <PriorityBadge p={r.priority} />
                </td>
                <td>
                  {r.lessonIds.map((id) => {
                    const l = getLesson(id)
                    return l ? (
                      <Link key={id} to={`/modulo/${l.module.id}/${id}`} className={s.lessonLink}>
                        {l.module.code}·L{l.index + 1}
                      </Link>
                    ) : (
                      <Pill key={id} tone="warning">
                        falta {id}
                      </Pill>
                    )
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
