/**
 * Pregunta a desarrollar con autocorrección guiada.
 *
 * Flujo: escribir (se guarda el borrador) → comparar con la rúbrica
 * marcando qué criterios cubriste → ver respuesta modelo, niveles de
 * calidad y errores frecuentes. El puntaje sale de los criterios marcados.
 */
import { useState } from 'react'
import type { WrittenExercise as W } from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { rubricScore } from '../../learning/mastery'
import { Button, Pill } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { Header } from './Exercise'
import s from './practice.module.css'

const LEVEL_LABEL = { insuficiente: 'Insuficiente', aceptable: 'Aceptable', excelente: 'Excelente' } as const
const LEVEL_TONE = { insuficiente: 'warning', aceptable: 'relation', excelente: 'mastery' } as const

export function WrittenExercise({
  exercise: e,
  index,
  onClosed,
}: {
  exercise: W
  index?: number
  onClosed?: (score: number) => void
  compact?: boolean
}) {
  const { state, dispatch } = useLearning()
  const draft = state.written[e.id]
  const prev = state.exercises[e.id]
  const [text, setText] = useState(draft?.text ?? '')
  const [phase, setPhase] = useState<'write' | 'grade' | 'done'>('write')
  const [met, setMet] = useState<number[]>([])
  const [hint, setHint] = useState(false)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  const save = (t: string) => {
    setText(t)
    dispatch({ type: 'written/draft', id: e.id, text: t })
  }

  const finish = (giveUp = false) => {
    const score = giveUp ? 0 : rubricScore(e.criteria, met)
    dispatch({ type: 'written/draft', id: e.id, text, met })
    dispatch({
      type: 'exercise/close',
      outcome: { id: e.id, score, solved: score >= 0.6, firstTry: score >= 0.6, hint, revealed: giveUp, wrongAttempts: 0, attempts: 1, helpLevel: giveUp ? 'original_solution' : hint ? 'conceptual_hint' : 'none' },
    })
    setPhase('done')
    onClosed?.(score)
  }

  const score = rubricScore(e.criteria, met)

  return (
    <article className={s.ex} data-kind="written" data-state={phase === 'done' ? (score >= 0.6 ? 'ok' : 'revealed') : 'open'}>
      <Header e={e} index={index} prevScore={prev?.lastScore} />
      {e.context && (
        <div className={s.caseBox}>
          <RichText text={e.context} />
        </div>
      )}
      <p className={s.prompt}>
        <RichText text={e.prompt} />
      </p>

      <label className={s.writeLabel}>
        <span>Tu respuesta (sin mirar apuntes). Se guarda sola.</span>
        <textarea
          className={s.textarea}
          value={text}
          onChange={(ev) => save(ev.target.value)}
          rows={7}
          readOnly={phase !== 'write'}
          placeholder="Arrancá con una idea central, desarrollá con los términos técnicos y cerrá justificando la decisión…"
        />
        <span className={s.wordCount}>{words} palabras</span>
      </label>

      {phase === 'write' && (
        <>
          {hint && (
            <div className={s.hint}>
              <b>Pista:</b> <RichText text={e.hint} />
            </div>
          )}
          <div className={s.actionsRow}>
            <Button onClick={() => setPhase('grade')} disabled={words < 15}>
              Comparar con la rúbrica
            </Button>
            {!hint && (
              <Button size="sm" variant="ghost" onClick={() => setHint(true)}>
                💡 Pista
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => finish(true)}>
              No sé: mostrame la respuesta
            </Button>
          </div>
          {words < 15 && <p className={s.multiNote}>Escribí al menos 15 palabras para poder autocorregirte.</p>}
        </>
      )}

      {phase === 'grade' && (
        <div className={s.rubric}>
          <h4>Criterios de corrección: marcá los que tu respuesta cubre de verdad</h4>
          <ul>
            {e.criteria.map((c, i) => (
              <li key={i}>
                <label className={s.criterion}>
                  <input type="checkbox" checked={met.includes(i)} onChange={() => setMet(met.includes(i) ? met.filter((x) => x !== i) : [...met, i])} />
                  <span>
                    <RichText text={c.text} />
                  </span>
                  <span className={s.weight}>{c.weight} pt</span>
                </label>
              </li>
            ))}
          </ul>
          <p className={s.multiNote}>Sé estricta: si lo pensaste pero no lo escribiste, no cuenta (en el parcial tampoco).</p>
          <div className={s.actionsRow}>
            <Button variant="success" onClick={() => finish()}>
              Confirmar autoevaluación ({Math.round(score * 100)}%)
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPhase('write')}>
              ← Seguir escribiendo
            </Button>
          </div>
        </div>
      )}

      {phase === 'done' && <WrittenSolution e={e} score={draft?.met ? rubricScore(e.criteria, draft.met) : score} />}
    </article>
  )
}

export function WrittenSolution({ e, score }: { e: W; score?: number }) {
  return (
    <div className={s.solution}>
      {score !== undefined && (
        <div className={s.resHead}>
          <b>Tu autoevaluación</b>
          <Pill tone={score >= 0.75 ? 'mastery' : score >= 0.5 ? 'relation' : 'warning'}>{Math.round(score * 100)}%</Pill>
        </div>
      )}
      <section>
        <h4>Respuesta modelo</h4>
        <div className={s.model}>
          {e.model.split('\n\n').map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </div>
      </section>
      {e.levels && e.levels.length > 0 && (
        <section>
          <h4>¿Qué diferencia una respuesta insuficiente de una excelente?</h4>
          <div className={s.levels}>
            {e.levels.map((l) => (
              <div key={l.level} className={s.level}>
                <Pill tone={LEVEL_TONE[l.level]}>{LEVEL_LABEL[l.level]}</Pill>
                <blockquote>
                  <RichText text={l.answer} />
                </blockquote>
                <p className={s.levelComment}>
                  <RichText text={l.comment} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      {e.commonErrors && e.commonErrors.length > 0 && (
        <section>
          <h4>Errores frecuentes</h4>
          <ul className={s.errors}>
            {e.commonErrors.map((x, i) => (
              <li key={i}>
                <RichText text={x} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h4>Explicación</h4>
        <p>
          <RichText text={e.explanation} />
        </p>
      </section>
    </div>
  )
}
