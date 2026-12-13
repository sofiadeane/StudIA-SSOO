/**
 * Evaluación diagnóstica de un módulo. Sirve para dos cosas:
 * - medir conocimientos previos antes de estudiar;
 * - intentar saltear el módulo: solo se habilita con ≥ 80% (no se marca
 *   como aprendido por elegir saltearlo).
 * Los ejercicios cuentan como evidencia de dominio como cualquier otro.
 */
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getExercise, getModule, modules } from '../../course'
import { useLearning } from '../../learning/LearningContext'
import { Button, ButtonLink, Callout, EmptyState, PageHeader, Ring } from '../../ui/primitives'
import { Exercise } from '../practice/Exercise'
import s from './course.module.css'

const PASS = 0.8

export default function DiagnosticPage() {
  const { moduleId = '' } = useParams()
  const [params] = useSearchParams()
  const skipping = params.get('saltear') === '1'
  const m = getModule(moduleId)
  const { dispatch } = useLearning()
  const [scores, setScores] = useState<Record<string, number>>({})
  const [round, setRound] = useState(0)
  if (!m) return <EmptyState title="No encontré ese módulo" />

  const items = m.diagnostic.map(getExercise).filter((e): e is NonNullable<typeof e> => !!e)
  const done = items.length > 0 && items.every((e) => scores[e.id] !== undefined)
  const total = done ? items.reduce((a, e) => a + scores[e.id], 0) / items.length : 0
  const next = modules[modules.findIndex((x) => x.id === m.id) + 1]

  return (
    <div className={s.page} key={round}>
      <nav className={s.crumbs} aria-label="Ubicación">
        <Link to="/">Recorrido</Link> / <Link to={`/modulo/${m.id}`}>{m.code}</Link> / <span>Diagnóstico</span>
      </nav>
      <PageHeader
        kicker={skipping ? 'Intentar saltear el módulo' : 'Evaluación diagnóstica'}
        title={m.title}
        lead={
          skipping
            ? `Respondé sin ayuda. Si sacás ${PASS * 100}% o más, podés avanzar; el módulo queda en tu registro y lo podés retomar cuando quieras.`
            : 'Respondé sin mirar nada: la idea es saber qué ya sabés y qué no. Las pistas bajan el puntaje.'
        }
      />
      <div className={s.exStack}>
        {items.map((e, i) => (
          <Exercise
            key={e.id}
            exercise={e}
            index={i + 1}
            onClosed={(sc) => {
              setScores((cur) => {
                const nextScores = { ...cur, [e.id]: sc }
                const all = items.every((x) => nextScores[x.id] !== undefined)
                if (all) dispatch({ type: 'module/diagnostic', id: m.id, score: items.reduce((a, x) => a + nextScores[x.id], 0) / items.length })
                return nextScores
              })
            }}
          />
        ))}
      </div>

      {done && (
        <section className={s.diagResult}>
          <Ring value={total} size={96} label="Resultado del diagnóstico" color={total >= PASS ? 'var(--mastery-c)' : 'var(--relation-c)'} />
          <div>
            <h2>{total >= PASS ? 'Dominio suficiente demostrado' : 'Conviene estudiar el módulo'}</h2>
            {total >= PASS ? (
              <p>
                Podés avanzar. Los conceptos evaluados ya cuentan como evidencia. El módulo <b>no</b> se marca como estudiado: si en un simulacro aparece flojo, te lo voy a recomendar de nuevo.
              </p>
            ) : (
              <Callout tone="tip">Mirá en qué ejercicios necesitaste pista o la solución: esos conceptos son los primeros a estudiar. No pasa nada, para eso está el diagnóstico.</Callout>
            )}
            <div className={s.actionsBar}>
              {total >= PASS && next ? (
                <ButtonLink to={`/modulo/${next.id}`}>Avanzar a {next.code} →</ButtonLink>
              ) : (
                <ButtonLink to={`/modulo/${m.id}/${m.lessons[0].id}`}>Estudiar el módulo</ButtonLink>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  setScores({})
                  setRound((r) => r + 1)
                }}
              >
                Repetir diagnóstico
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
