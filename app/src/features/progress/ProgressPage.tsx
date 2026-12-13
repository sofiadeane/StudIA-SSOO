/**
 * Mi progreso: los cuatro niveles (visto / estudiado / practicado /
 * demostrado), avance por módulo, conceptos dominados / pendientes / a
 * reforzar con sus señales de dificultad, simulacros y actividad diaria.
 */
import { Link } from 'react-router-dom'
import { exams } from '../../course'
import { useLearning } from '../../learning/LearningContext'
import { FLAG_LABEL } from '../../learning/mastery'
import { useCourseProgress } from '../../learning/useCourse'
import { Button, PageHeader, Pill, PriorityBadge, ProgressBar, Ring, Stat } from '../../ui/primitives'
import { STAGE_LABEL } from '../course/stage'
import s from './progress.module.css'

export default function ProgressPage() {
  const { state, dispatch } = useLearning()
  const p = useCourseProgress()
  const concepts = p.modules.flatMap((m) => m.concepts)
  const demonstrated = concepts.filter((c) => c.status === 'demostrado')
  const inProgress = concepts.filter((c) => c.status === 'en-progreso')
  const days = lastDays(21)

  return (
    <div className={s.page}>
      <PageHeader kicker="Mi progreso" title="Progreso real, no pantallas vistas" lead="Visto y estudiado dicen cuánto recorriste. Practicado y demostrado dicen cuánto sabés. Solo los ejercicios, diagnósticos y simulacros mueven el dominio." />

      <section className={s.levels}>
        <LevelCard label="Visto" value={p.viewed} color="var(--theory-c)" text="Lecciones abiertas" />
        <LevelCard label="Estudiado" value={p.studied} color="var(--concept-c)" text="Lecciones cerradas" />
        <LevelCard label="Practicado" value={p.practiced} color="var(--activity-c)" text="Ejercicios intentados" />
        <LevelCard label="Demostrado" value={p.demonstrated} color="var(--mastery-c)" text="Conceptos con dominio" />
      </section>

      <section className={s.row}>
        <div className={s.card}>
          <h2>Objetivo diario</h2>
          <div className={s.goalRow}>
            <Stat value={`${p.todayCount}/${state.dailyGoal}`} label="ejercicios hoy" />
            <Stat value={p.streak} label="días seguidos (opcional)" />
            <label className={s.goalInput}>
              Objetivo
              <input type="number" min={1} max={200} value={state.dailyGoal} onChange={(e) => dispatch({ type: 'goal/set', value: Number(e.target.value) })} />
            </label>
          </div>
          <div className={s.heat} aria-label="Actividad de los últimos 21 días">
            {days.map((d) => {
              const n = state.activity[d] ?? 0
              const lvl = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3
              return <span key={d} data-l={lvl} title={`${d}: ${n} ejercicios`} />
            })}
          </div>
        </div>
        <div className={s.card}>
          <h2>Simulacros</h2>
          {exams.map((x) => {
            const r = state.exams[x.id] ?? []
            return (
              <div key={x.id} className={s.examRow}>
                <Link to={`/simulacros/${x.id}`}>{x.title}</Link>
                {r.length ? (
                  <span className={s.scores}>
                    {r.slice(-4).map((res, i) => (
                      <Pill key={i} tone={res.total >= 0.8 ? 'mastery' : res.total >= 0.6 ? 'relation' : 'warning'}>
                        {Math.round(res.total * 100)}
                      </Pill>
                    ))}
                  </span>
                ) : (
                  <span className={s.muted}>sin intentos</span>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <section className={s.card}>
        <h2>Por módulo</h2>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Módulo</th>
                <th>Prioridad</th>
                <th>Etapa</th>
                <th>Lecciones</th>
                <th>Ejercicios</th>
                <th>Dominio</th>
                <th>Diagnóstico</th>
              </tr>
            </thead>
            <tbody>
              {p.modules.map((mp) => (
                <tr key={mp.module.id}>
                  <th scope="row">
                    <Link to={`/modulo/${mp.module.id}`}>
                      {mp.module.code} · {mp.module.title}
                    </Link>
                  </th>
                  <td>
                    <PriorityBadge p={mp.module.priority} />
                  </td>
                  <td>{STAGE_LABEL[mp.stage]}</td>
                  <td>
                    {mp.lessonsDone}/{mp.lessons}
                  </td>
                  <td>
                    {mp.exercisesDone}/{mp.exercises}
                  </td>
                  <td className={s.barCell}>
                    <ProgressBar value={mp.mastery} showValue label={`${mp.demonstrated}/${mp.concepts.length} conceptos`} />
                  </td>
                  <td>{mp.diagnostic !== undefined ? `${Math.round(mp.diagnostic * 100)}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={s.cols}>
        <div className={s.card}>
          <h2>Necesitan refuerzo ({p.weak.length})</h2>
          <ul className={s.list}>
            {p.weak.map((c) => (
              <li key={c.concept.id} className={s.weak}>
                <Link to={`/practica?concepto=${c.concept.id}`}>{c.concept.name}</Link>
                <small>
                  {Math.round(c.score * 100)}% · {c.flags.map((f) => FLAG_LABEL[f]).join(' · ') || 'resultados bajos'}
                </small>
              </li>
            ))}
            {p.weak.length === 0 && <li className={s.muted}>Sin señales por ahora.</li>}
          </ul>
        </div>
        <div className={s.card}>
          <h2>Dominados ({demonstrated.length})</h2>
          <ul className={s.list}>
            {demonstrated.map((c) => (
              <li key={c.concept.id}>
                ✓ {c.concept.name} <small>{Math.round(c.score * 100)}%</small>
              </li>
            ))}
            {demonstrated.length === 0 && <li className={s.muted}>Todavía ninguno: hacen falta al menos dos resultados buenos (o una pregunta a desarrollar bien resuelta).</li>}
          </ul>
          <h2 className={s.mt}>En progreso ({inProgress.length})</h2>
          <ul className={s.list}>
            {inProgress.map((c) => (
              <li key={c.concept.id}>
                <Link to={`/practica?concepto=${c.concept.id}`}>{c.concept.name}</Link> <small>{Math.round(c.score * 100)}%</small>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.card}>
          <h2>Pendientes ({p.pendingConcepts.length})</h2>
          <p className={s.muted}>Conceptos sin ningún ejercicio resuelto todavía.</p>
          <ul className={s.list}>
            {p.pendingConcepts.slice(0, 40).map((c) => (
              <li key={c.concept.id}>
                <Link to={`/practica?concepto=${c.concept.id}`}>{c.concept.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.danger}>
        <div>
          <b>Exportar / reiniciar</b>
          <p className={s.muted}>El progreso vive en este navegador (localStorage). Podés exportarlo para no perderlo.</p>
        </div>
        <div className={s.dangerBtns}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `studia-progreso-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
            }}
          >
            Exportar JSON
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (window.confirm('¿Borrar TODO el progreso? No se puede deshacer.')) dispatch({ type: 'reset' })
            }}
          >
            Reiniciar progreso
          </Button>
        </div>
      </section>
    </div>
  )
}

function LevelCard({ label, value, color, text }: { label: string; value: number; color: string; text: string }) {
  return (
    <div className={s.level}>
      <Ring value={value} size={76} color={color} label={label} />
      <div>
        <b>{label}</b>
        <small>{text}</small>
      </div>
    </div>
  )
}

function lastDays(n: number) {
  const out: string[] = []
  const d = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d)
    x.setDate(d.getDate() - i)
    out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`)
  }
  return out
}
