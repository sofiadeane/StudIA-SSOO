/**
 * Simulacros de parcial: sin apuntes, a desarrollar, sobre un caso.
 * Fases: intro → escritura con reloj → autocorrección con rúbrica
 * criterio por criterio → informe de fortalezas, debilidades y refuerzos.
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { exams, getConcept, getExam, modules } from '../../course'
import { preferences } from '../../course/preferences'
import type { MockExam, WrittenExercise } from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { rubricScore } from '../../learning/mastery'
import type { ExamResult } from '../../learning/state'
import { Button, ButtonLink, Callout, EmptyState, PageHeader, Pill, ProgressBar, Ring } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { WrittenSolution } from '../practice/Written'
import s from './exam.module.css'

const KIND = { parcial: 'Simulacro de parcial', tematico: 'Temático', integrador: 'Integrador' } as const

export function ExamsPage() {
  const { state } = useLearning()
  return (
    <div className={s.page}>
      <PageHeader
        kicker="Simulacros"
        title="Escribir como en el parcial"
        lead="Caso práctico, preguntas a desarrollar, sin apuntes y con reloj. Después te autocorregís con criterios y una respuesta modelo."
      />
      <Callout tone="exam" title="Cómo usarlos">
        Hacelos en serio: cerrá todo, poné el reloj y escribí en oraciones completas. Si en una pregunta no sabés, escribí lo que sí sabés: en el parcial un desarrollo parcial suma. La autocorrección solo sirve si sos estricta.
      </Callout>
      <div className={s.grid}>
        {exams.map((x) => {
          const res = state.exams[x.id] ?? []
          const last = res[res.length - 1]
          const inProgress = !!state.examSessions[x.id]
          return (
            <Link key={x.id} to={`/simulacros/${x.id}`} className={s.card}>
              <div className={s.cardTop}>
                <Pill tone="activity">{KIND[x.kind]}</Pill>
                <span className={s.muted}>
                  {x.minutes} min · {x.items.length} consignas
                </span>
              </div>
              <h3>{x.title}</h3>
              <p className={s.muted}>Caso: {x.caseTitle}</p>
              {inProgress ? <Pill tone="relation">En curso</Pill> : last ? <ProgressBar value={last.total} label={`Último resultado (${res.length} intento/s)`} /> : <span className={s.muted}>Sin intentos</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function ExamPage() {
  const { examId = '' } = useParams()
  const x = getExam(examId)
  const { state, dispatch } = useLearning()
  const session = state.examSessions[examId]
  const results = state.exams[examId] ?? []
  const [showReport, setShowReport] = useState(true)
  if (!x) return <EmptyState title="No encontré ese simulacro" />

  if (session?.phase === 'writing') return <Writing exam={x} />
  if (session?.phase === 'grading') return <Grading exam={x} />

  const last = results[results.length - 1]
  return (
    <div className={s.page}>
      <nav className={s.crumbs}>
        <Link to="/simulacros">Simulacros</Link> / <span>{x.title}</span>
      </nav>
      <PageHeader kicker={KIND[x.kind]} title={x.title} lead={`${x.minutes} minutos · ${x.items.length} consignas · ${x.items.reduce((a, i) => a + i.points, 0)} puntos`} />
      {last && showReport ? (
        <>
          <Report exam={x} result={last} attempts={results.length} />
          <div className={s.actions}>
            <Button onClick={() => setShowReport(false)}>Volver a rendirlo</Button>
          </div>
        </>
      ) : (
        <section className={s.intro}>
          <h2>Condiciones</h2>
          <ul>
            {preferences.evaluation === 'oral' ? (
              <>
                <li>Sin apuntes: como en el oral real.</li>
                <li>Respondé en voz alta (o anotá un punteo), con terminología de la cátedra y justificando; después autocorregí con la rúbrica.</li>
              </>
            ) : (
              <>
                <li>Sin apuntes ni código: como en el parcial real.</li>
                <li>Escribí en prosa, con terminología técnica y justificando cada decisión.</li>
              </>
            )}
            <li>El reloj es orientativo: si se termina, te avisa pero podés entregar igual (y anotá cuánto te pasaste).</li>
            <li>Las respuestas se guardan solas: si cerrás la pestaña, retomás donde estabas.</li>
          </ul>
          <div className={s.actions}>
            <Button onClick={() => dispatch({ type: 'exam/start', id: x.id })}>Empezar simulacro</Button>
            {last && (
              <Button variant="secondary" onClick={() => setShowReport(true)}>
                Ver último informe
              </Button>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

function useClock(startedAt: string, minutes: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const elapsed = Math.max(0, now - new Date(startedAt).getTime())
  const left = minutes * 60_000 - elapsed
  return { elapsedMin: Math.round(elapsed / 60_000), left }
}

const fmt = (ms: number) => {
  const neg = ms < 0
  const t = Math.abs(Math.floor(ms / 1000))
  return `${neg ? '+' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

function CaseBox({ exam }: { exam: MockExam }) {
  return (
    <section className={s.case}>
      <span className={s.caseKicker}>Caso</span>
      <h2>{exam.caseTitle}</h2>
      {exam.caseText.map((p, i) => (
        <p key={i}>
          <RichText text={p} />
        </p>
      ))}
    </section>
  )
}

function itemsOf(exam: MockExam) {
  return exam.items
    .map((it) => ({ ...it, ex: exam.exercises.find((e) => e.id === it.exerciseId) }))
    .filter((it): it is typeof it & { ex: WrittenExercise } => !!it.ex)
}

function Writing({ exam }: { exam: MockExam }) {
  const { state, dispatch } = useLearning()
  const session = state.examSessions[exam.id]
  const { left } = useClock(session.startedAt, exam.minutes)
  const items = itemsOf(exam)
  const answered = items.filter((it) => (session.answers[it.exerciseId] ?? '').trim().length > 20).length
  return (
    <div className={s.page}>
      <div className={s.clock} data-over={left < 0} role="timer" aria-label="Tiempo restante">
        <span>{exam.title}</span>
        <b>{left >= 0 ? fmt(left) : `Tiempo cumplido ${fmt(left)}`}</b>
        <span>
          {answered}/{items.length} respondidas
        </span>
      </div>
      <CaseBox exam={exam} />
      {items.map((it, i) => (
        <section key={it.exerciseId} className={s.item}>
          <div className={s.itemHead}>
            <b>Consigna {i + 1}</b>
            <Pill>{it.points} pts</Pill>
          </div>
          {it.ex.context && (
            <p className={s.muted}>
              <RichText text={it.ex.context} />
            </p>
          )}
          <p className={s.prompt}>
            <RichText text={it.ex.prompt} />
          </p>
          <textarea
            className={s.textarea}
            rows={8}
            value={session.answers[it.exerciseId] ?? ''}
            onChange={(e) => dispatch({ type: 'exam/answer', id: exam.id, itemId: it.exerciseId, text: e.target.value })}
            aria-label={`Respuesta a la consigna ${i + 1}`}
          />
        </section>
      ))}
      <div className={s.actions}>
        <Button
          onClick={() => {
            if (answered < items.length && !window.confirm('Hay consignas sin responder. ¿Entregar igual?')) return
            dispatch({ type: 'exam/to-grading', id: exam.id })
          }}
        >
          Entregar y autocorregir
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (window.confirm('¿Descartar este intento? Se borran las respuestas.')) dispatch({ type: 'exam/discard', id: exam.id })
          }}
        >
          Descartar intento
        </Button>
      </div>
    </div>
  )
}

function Grading({ exam }: { exam: MockExam }) {
  const { state, dispatch } = useLearning()
  const session = state.examSessions[exam.id]
  const { elapsedMin } = useClock(session.startedAt, exam.minutes)
  const items = itemsOf(exam)
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const finish = () => {
    const scores: Record<string, number> = {}
    let pts = 0
    let total = 0
    for (const it of items) {
      const sc = rubricScore(it.ex.criteria, session.met[it.exerciseId] ?? [])
      scores[it.exerciseId] = sc
      pts += sc * it.points
      total += it.points
      dispatch({
        type: 'exercise/close',
        outcome: { id: it.exerciseId, score: sc, solved: sc >= 0.6, firstTry: sc >= 0.6, hint: false, revealed: false, wrongAttempts: 0, attempts: 1 },
      })
    }
    const result: ExamResult = { at: new Date().toISOString(), scores, total: total ? pts / total : 0, minutesUsed: elapsedMin }
    dispatch({ type: 'exam/finish', id: exam.id, result })
  }

  return (
    <div className={s.page}>
      <PageHeader
        kicker="Autocorrección"
        title={exam.title}
        lead="Para cada consigna, marcá solo los criterios que tu respuesta cubre explícitamente. Después mirá la respuesta modelo y los niveles de calidad."
      />
      {items.map((it, i) => {
        const met = session.met[it.exerciseId] ?? []
        return (
          <section key={it.exerciseId} className={s.item}>
            <div className={s.itemHead}>
              <b>Consigna {i + 1}</b>
              <Pill tone="mastery">
                {Math.round(rubricScore(it.ex.criteria, met) * it.points * 10) / 10} / {it.points} pts
              </Pill>
            </div>
            <p className={s.prompt}>
              <RichText text={it.ex.prompt} />
            </p>
            <div className={s.answer}>
              <span className={s.muted}>Tu respuesta</span>
              <p>{session.answers[it.exerciseId]?.trim() || <i>(sin responder)</i>}</p>
            </div>
            <ul className={s.criteria}>
              {it.ex.criteria.map((c, ci) => (
                <li key={ci}>
                  <label>
                    <input
                      type="checkbox"
                      checked={met.includes(ci)}
                      onChange={() =>
                        dispatch({ type: 'exam/met', id: exam.id, itemId: it.exerciseId, met: met.includes(ci) ? met.filter((x) => x !== ci) : [...met, ci] })
                      }
                    />
                    <span>
                      <RichText text={c.text} />
                    </span>
                    <small>{c.weight}</small>
                  </label>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="secondary" onClick={() => setOpen({ ...open, [it.exerciseId]: !open[it.exerciseId] })}>
              {open[it.exerciseId] ? 'Ocultar respuesta modelo' : 'Ver respuesta modelo y niveles'}
            </Button>
            {open[it.exerciseId] && <WrittenSolution e={it.ex} />}
          </section>
        )
      })}
      <div className={s.actions}>
        <Button variant="success" onClick={finish}>
          Cerrar corrección y ver informe
        </Button>
      </div>
    </div>
  )
}

function Report({ exam, result, attempts }: { exam: MockExam; result: ExamResult; attempts: number }) {
  const items = itemsOf(exam)
  const byConcept = useMemo(() => {
    const acc = new Map<string, { sum: number; n: number }>()
    for (const it of items)
      for (const c of it.ex.conceptIds) {
        const cur = acc.get(c) ?? { sum: 0, n: 0 }
        cur.sum += result.scores[it.exerciseId] ?? 0
        cur.n++
        acc.set(c, cur)
      }
    return [...acc.entries()].map(([id, v]) => ({ id, concept: getConcept(id), score: v.sum / v.n })).sort((a, b) => b.score - a.score)
  }, [items, result])
  const strong = byConcept.filter((c) => c.score >= 0.75)
  const weak = byConcept.filter((c) => c.score < 0.6)
  const weakModules = [...new Set(weak.map((c) => c.concept?.moduleId).filter(Boolean))].map((id) => modules.find((m) => m.id === id)!).filter(Boolean)
  const pass = result.total >= 0.6

  return (
    <section className={s.report}>
      <div className={s.reportHead}>
        <Ring value={result.total} size={110} label="Puntaje total" color={pass ? 'var(--mastery-c)' : 'var(--warning-c)'} />
        <div>
          <h2>{result.total >= 0.8 ? 'Nivel de promoción' : pass ? 'Aprobado' : 'Todavía no alcanza'}</h2>
          <p className={s.muted}>
            {Math.round(result.total * 100)} / 100 · {result.minutesUsed} min usados de {exam.minutes} · intento {attempts}
          </p>
          <p className={s.muted}>Los criterios y umbrales se configuran en cada evaluación.</p>
        </div>
      </div>
      <div className={s.reportGrid}>
        <div>
          <h3>Por consigna</h3>
          {items.map((it, i) => (
            <ProgressBar key={it.exerciseId} value={result.scores[it.exerciseId] ?? 0} label={`Consigna ${i + 1} (${it.points} pts)`} color={(result.scores[it.exerciseId] ?? 0) >= 0.6 ? 'var(--mastery-c)' : 'var(--warning-c)'} />
          ))}
        </div>
        <div>
          <h3>Fortalezas</h3>
          {strong.length ? (
            <ul>
              {strong.map((c) => (
                <li key={c.id}>{c.concept?.name ?? c.id}</li>
              ))}
            </ul>
          ) : (
            <p className={s.muted}>Ningún concepto llegó a 75% en este intento.</p>
          )}
          <h3>A reforzar</h3>
          {weak.length ? (
            <ul className={s.weak}>
              {weak.map((c) => (
                <li key={c.id}>
                  <Link to={`/practica?concepto=${c.id}`}>{c.concept?.name ?? c.id}</Link> · {Math.round(c.score * 100)}%
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.muted}>Nada por debajo de 60%.</p>
          )}
        </div>
      </div>
      {weakModules.length > 0 && (
        <div className={s.actions}>
          {weakModules.map((m) => (
            <ButtonLink key={m.id} to={`/modulo/${m.id}`} variant="secondary" size="sm">
              Repasar {m.code} · {m.title}
            </ButtonLink>
          ))}
        </div>
      )}
    </section>
  )
}
