/**
 * Planes de estudio: parcial (2 jornadas intensivas) y recuperatorio
 * (7 días). Bloques tildables; los días adaptativos agregan los módulos
 * con dominio más bajo según los resultados reales.
 */
import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { plans } from '../../course/plan'
import type { BlockKind, PlanDay } from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { useCourseProgress } from '../../learning/useCourse'
import { PageHeader, Pill, PriorityBadge, ProgressBar } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import s from './plan.module.css'

const KIND: Record<BlockKind, { label: string; color: string; icon: string }> = {
  lectura: { label: 'Lectura', color: 'var(--theory-c)', icon: '◆' },
  visual: { label: 'Visual', color: 'var(--relation-c)', icon: '⇄' },
  practica: { label: 'Práctica', color: 'var(--activity-c)', icon: '▶' },
  recuperacion: { label: 'Recuperación activa', color: 'var(--concept-c)', icon: '✦' },
  repaso: { label: 'Repaso acumulativo', color: 'var(--code-c)', icon: '↻' },
  simulacro: { label: 'Simulacro', color: 'var(--mastery-c)', icon: '✎' },
  escritura: { label: 'Escritura', color: 'var(--mastery-c)', icon: '✎' },
  pausa: { label: 'Pausa', color: 'var(--line-strong)', icon: '◌' },
}

export default function PlanPage() {
  const [planId, setPlanId] = useState<'parcial' | 'recuperatorio'>('parcial')
  const plan = plans.find((p) => p.id === planId)!
  const { state } = useLearning()
  const blocks = plan.days.flatMap((d) => d.blocks.filter((b) => b.kind !== 'pausa'))
  const done = blocks.filter((b) => state.planDone[b.id]).length

  return (
    <div className={s.page}>
      <PageHeader kicker="Plan de estudio" title={plan.title} lead={<RichText text={plan.intro} />} />
      <div className={s.tabs} role="tablist">
        <button role="tab" aria-selected={planId === 'parcial'} className={s.tab} onClick={() => setPlanId('parcial')}>
          {plans[0]?.title ?? 'Plan'}
        </button>
        <button role="tab" aria-selected={planId === 'recuperatorio'} className={s.tab} onClick={() => setPlanId('recuperatorio')}>
          {plans[1]?.title ?? 'Refuerzo'}
        </button>
      </div>
      <ProgressBar value={blocks.length ? done / blocks.length : 0} label={`${done} de ${blocks.length} bloques hechos`} color="var(--activity-c)" />
      <div className={s.legend}>
        {Object.entries(KIND).map(([k, v]) => (
          <span key={k} className={s.legendItem} style={{ '--k': v.color } as CSSProperties}>
            <span aria-hidden>{v.icon}</span> {v.label}
          </span>
        ))}
      </div>
      {plan.days.map((d) => (
        <Day key={d.id} day={d} />
      ))}
    </div>
  )
}

function Day({ day }: { day: PlanDay }) {
  const { state, dispatch } = useLearning()
  const p = useCourseProgress()
  const effective = day.blocks.filter((b) => b.kind !== 'pausa').reduce((a, b) => a + b.minutes, 0)
  const total = day.blocks.reduce((a, b) => a + b.minutes, 0)
  const weakest = day.adaptive
    ? [...p.modules].sort((a, b) => a.mastery - b.mastery || (b.module.priority === 'fundamental' ? 1 : 0) - (a.module.priority === 'fundamental' ? 1 : 0)).slice(0, 3)
    : []
  return (
    <section className={s.day}>
      <header className={s.dayHead}>
        <div>
          <h2>{day.title}</h2>
          <p>
            <RichText text={day.focus} />
          </p>
        </div>
        <span className={s.dayTime}>
          <b>{Math.round((effective / 60) * 10) / 10} h</b> efectivas
          <small>{Math.round((total / 60) * 10) / 10} h con pausas</small>
        </span>
      </header>
      {day.adaptive && (
        <div className={s.adaptive}>
          <b>Prioridad según tus resultados:</b>
          {weakest.map((mp) => (
            <Link key={mp.module.id} to={`/modulo/${mp.module.id}`} className={s.adaptiveItem}>
              {mp.module.code} · {mp.module.title} <PriorityBadge p={mp.module.priority} /> <Pill tone={mp.mastery < 0.5 ? 'warning' : 'relation'}>dominio {Math.round(mp.mastery * 100)}%</Pill>
            </Link>
          ))}
        </div>
      )}
      <ol className={s.blocks}>
        {day.blocks.map((b) => {
          const k = KIND[b.kind]
          const checked = !!state.planDone[b.id]
          return (
            <li key={b.id} className={s.block} data-kind={b.kind} data-done={checked} style={{ '--k': k.color } as CSSProperties}>
              {b.kind === 'pausa' ? (
                <span className={s.pause}>
                  ◌ {b.title} · {b.minutes} min
                </span>
              ) : (
                <>
                  <label className={s.check}>
                    <input type="checkbox" checked={checked} onChange={() => dispatch({ type: 'plan/toggle', id: b.id })} />
                    <span className="visually-hidden">Marcar como hecho</span>
                  </label>
                  <div className={s.blockBody}>
                    <div className={s.blockTop}>
                      <span className={s.kind}>
                        {k.icon} {k.label}
                      </span>
                      <span className={s.min}>{b.minutes} min</span>
                    </div>
                    <b>
                      <RichText text={b.title} />
                    </b>
                    {b.detail && (
                      <p>
                        <RichText text={b.detail} />
                      </p>
                    )}
                    {b.links && (
                      <div className={s.links}>
                        {b.links.map((l) => (
                          <Link key={l.to + l.label} to={l.to}>
                            {l.label} →
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
