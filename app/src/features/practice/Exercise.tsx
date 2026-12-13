/**
 * Motor de ejercicios. Un componente por consigna, con el ciclo pedido
 * por el master prompt:
 *   1. responder → 2. feedback específico (qué parte está bien / qué revisar)
 *   3. pista opcional → 4. reintentar → 5. explicación completa tras el 2º
 *   intento fallido o cuando se pide.
 * Al cerrarse (resuelto o solución vista) registra un ExerciseOutcome.
 */
import { useMemo, useState, type ReactNode } from 'react'
import type {
  ChoiceExercise,
  ClassifyExercise,
  Exercise as Ex,
  ExerciseMode,
  MatchExercise,
  OrderExercise,
  SpotExercise,
  TrueFalseExercise,
} from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { scoreAuto } from '../../learning/state'
import { CodeBlock } from '../../ui/CodeBlock'
import { Button, Pill } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { WrittenExercise } from './Written'
import { Flashcard } from './Flashcard'
import { playSound } from '../../app/sounds'
import s from './practice.module.css'

export const MODE_LABEL: Record<ExerciseMode, string> = {
  reconocimiento: 'Reconocimiento',
  relacionamiento: 'Relacionamiento',
  interpretacion: 'Interpretación',
  diagnostico: 'Diagnóstico',
  construccion: 'Construcción',
  justificacion: 'Justificación',
  aplicacion: 'Aplicación',
  recuperacion: 'Recuperación activa',
}

/** Mezcla determinística (misma consigna → mismo orden), distinta del orden correcto. */
export function shuffle<T>(xs: T[], seed: string): T[] {
  let h = 2166136261
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rnd = () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return ((h >>> 0) % 10000) / 10000
  }
  const out = xs.map((x, i) => ({ x, i, k: rnd() }))
  out.sort((a, b) => a.k - b.k)
  if (out.length > 1 && out.every((o, i) => o.i === i)) out.push(out.shift()!)
  return out.map((o) => o.x)
}

export interface ExerciseProps {
  exercise: Ex
  /** Numeración visible ("Ejercicio 3"). */
  index?: number
  /** Callback adicional al cerrarse (diagnóstico, sesiones de repaso). */
  onClosed?: (score: number) => void
  compact?: boolean
}

export function Exercise(props: ExerciseProps) {
  // `key` fuerza un estado limpio al reintentar desde cero.
  const [round, setRound] = useState(0)
  if (props.exercise.kind === 'flashcard') return <Flashcard exercise={props.exercise} index={props.index} onClosed={props.onClosed} />
  return <ExerciseInner key={round} {...props} onRestart={() => setRound((r) => r + 1)} />
}

interface Verdict {
  correct: boolean
  /** Qué parte del razonamiento es correcta / qué revisar. */
  good?: string
  fix?: string
  /** Feedback por ítem (índice → texto) para mostrar al lado de cada opción. */
  items?: Record<number, { ok: boolean; text?: string }>
}

function ExerciseInner({ exercise: e, index, onClosed, onRestart, compact }: ExerciseProps & { onRestart: () => void }) {
  const { state, dispatch } = useLearning()
  const prev = state.exercises[e.id]
  const [attempts, setAttempts] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [hint, setHint] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const closed = solved || revealed

  const close = (ok: boolean, rev: boolean, wrongCount: number, attemptCount: number) => {
    const score = scoreAuto({ solved: ok, revealed: rev, hint, wrongAttempts: wrongCount })
    dispatch({
      type: 'exercise/close',
      outcome: { id: e.id, score, solved: ok, firstTry: ok && wrongCount === 0, hint, revealed: rev, wrongAttempts: wrongCount, attempts: attemptCount, helpLevel: rev ? 'original_solution' : hint ? 'procedural_hint' : 'none' },
    })
    onClosed?.(score)
  }

  const submit = (v: Verdict) => {
    const a = attempts + 1
    setAttempts(a)
    setVerdict(v)
    if (v.correct) {
      setSolved(true)
      close(true, false, wrong, a)
    } else {
      playSound('fail')
      const w = wrong + 1
      setWrong(w)
      if (w >= 2) {
        setRevealed(true)
        close(false, true, w, a)
      }
    }
  }

  const reveal = () => {
    setRevealed(true)
    close(false, true, wrong, attempts)
  }

  if (e.kind === 'written') return <WrittenExercise exercise={e} index={index} onClosed={onClosed} compact={compact} />

  return (
    <article className={s.ex} data-state={solved ? 'ok' : revealed ? 'revealed' : verdict && !verdict.correct ? 'wrong' : 'open'}>
      <Header e={e} index={index} prevScore={prev?.lastScore} />
      {e.context && (
        <p className={s.context}>
          <RichText text={e.context} />
        </p>
      )}
      {e.code && <CodeBlock code={e.code.code} lang={e.code.lang} showLines />}
      <p className={s.prompt}>
        <RichText text={e.prompt} />
      </p>

      <Body e={e} closed={closed} verdict={verdict} onSubmit={submit} clearVerdict={() => setVerdict(null)} />

      {verdict && !verdict.correct && !closed && (
        <div className={s.feedback} role="status">
          <b>Todavía no.</b>
          {verdict.good && (
            <p>
              <span className={s.fbGood}>✓ Bien:</span> {verdict.good}
            </p>
          )}
          {verdict.fix && (
            <p>
              <span className={s.fbFix}>↻ Revisá:</span> {verdict.fix}
            </p>
          )}
          <p className={s.fbNext}>Tenés un intento más. {hint ? '' : 'Si querés, pedí una pista.'}</p>
        </div>
      )}

      {hint && !closed && (
        <div className={s.hint}>
          <b>Pista:</b> <RichText text={e.hint} />
        </div>
      )}

      {!closed && (
        <div className={s.actionsRow}>
          {!hint && (
            <Button size="sm" variant="ghost" onClick={() => setHint(true)}>
              💡 Pista
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={reveal}>
            Ver solución
          </Button>
        </div>
      )}

      {closed && (
        <div className={s.resolution} data-ok={solved}>
          <div className={s.resHead}>
            <b>{solved ? (wrong === 0 && !hint ? '¡Correcto al primer intento!' : '¡Resuelto!') : 'Solución'}</b>
            <Pill tone={solved ? 'mastery' : 'warning'}>
              {solved ? (wrong === 0 ? (hint ? 'con pista' : 'primer intento') : `${wrong + 1}º intento`) : 'a reforzar'}
            </Pill>
          </div>
          <p>
            <RichText text={e.explanation} />
          </p>
          <Button size="sm" variant="secondary" onClick={onRestart}>
            ↻ Practicar de nuevo
          </Button>
        </div>
      )}
    </article>
  )
}

export function Header({ e, index, prevScore }: { e: Ex; index?: number; prevScore?: number }) {
  return (
    <header className={s.exHead}>
      <span className={s.exKicker}>
        <span className={s.exIcon} aria-hidden>
          ▶
        </span>
        {index !== undefined ? `Ejercicio ${index}` : 'Ejercicio'} · {MODE_LABEL[e.mode]}
      </span>
      <span className={s.exMeta}>
        <span title="Dificultad" aria-label={`Dificultad ${e.difficulty} de 3`}>
          {'●'.repeat(e.difficulty)}
          <span className={s.dim}>{'●'.repeat(3 - e.difficulty)}</span>
        </span>
        {prevScore !== undefined && (
          <Pill tone={prevScore >= 0.75 ? 'mastery' : prevScore >= 0.5 ? 'relation' : 'warning'} title="Resultado del último intento">
            último: {Math.round(prevScore * 100)}%
          </Pill>
        )}
      </span>
    </header>
  )
}

// ─── Cuerpos por tipo ───────────────────────────────────────────────────

interface BodyProps {
  closed: boolean
  verdict: Verdict | null
  onSubmit: (v: Verdict) => void
  clearVerdict: () => void
}

function Body({ e, ...rest }: BodyProps & { e: Ex }) {
  switch (e.kind) {
    case 'choice':
      return <Choice e={e} {...rest} />
    case 'truefalse':
      return <TrueFalse e={e} {...rest} />
    case 'order':
      return <Order e={e} {...rest} />
    case 'match':
      return <Match e={e} {...rest} />
    case 'classify':
      return <Classify e={e} {...rest} />
    case 'spot':
      return <Spot e={e} {...rest} />
    default:
      return null
  }
}

function Check({ disabled, onClick, children = 'Comprobar' }: { disabled?: boolean; onClick: () => void; children?: ReactNode }) {
  return (
    <div className={s.checkRow}>
      <Button onClick={onClick} disabled={disabled}>
        {children}
      </Button>
    </div>
  )
}

function Choice({ e, closed, verdict, onSubmit, clearVerdict }: BodyProps & { e: ChoiceExercise }) {
  const multi = e.answer.length > 1
  const order = useMemo(() => shuffle(e.options.map((_, i) => i), e.id), [e])
  const [sel, setSel] = useState<number[]>([])
  const toggle = (i: number) => {
    if (closed) return
    clearVerdict()
    setSel((cur) => (multi ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]) : [i]))
  }
  const check = () => {
    const right = sel.filter((i) => e.answer.includes(i))
    const wrongSel = sel.filter((i) => !e.answer.includes(i))
    const missing = e.answer.filter((i) => !sel.includes(i))
    const correct = wrongSel.length === 0 && missing.length === 0
    const items: Verdict['items'] = {}
    for (const i of sel) items[i] = { ok: e.answer.includes(i), text: e.options[i].feedback }
    onSubmit({
      correct,
      items,
      good: right.length ? (multi ? `${right.length} de las opciones que marcaste son correctas.` : undefined) : undefined,
      fix: correct
        ? undefined
        : multi
          ? [wrongSel.length && `${wrongSel.length} opción(es) marcada(s) no corresponde(n)`, missing.length && `falta(n) ${missing.length} opción(es) correcta(s)`]
              .filter(Boolean)
              .join('; ') + '. Leé el feedback al lado de lo que marcaste.'
          : 'Leé por qué esa opción no encaja (al lado de la opción).',
    })
  }
  return (
    <>
      {multi && <p className={s.multiNote}>Puede haber más de una correcta.</p>}
      <ul className={s.options} role={multi ? 'group' : 'radiogroup'}>
        {order.map((i) => {
          const fb = verdict?.items?.[i]
          const showAnswer = closed && e.answer.includes(i)
          return (
            <li key={i}>
              <button
                type="button"
                role={multi ? 'checkbox' : 'radio'}
                aria-checked={sel.includes(i)}
                className={s.option}
                data-selected={sel.includes(i)}
                data-ok={closed ? e.answer.includes(i) : fb ? fb.ok : undefined}
                data-wrong={fb && !fb.ok ? true : undefined}
                onClick={() => toggle(i)}
                disabled={closed}
              >
                <span className={s.optMark} aria-hidden>
                  {showAnswer ? '✓' : fb ? (fb.ok ? '✓' : '✗') : multi ? (sel.includes(i) ? '■' : '□') : sel.includes(i) ? '●' : '○'}
                </span>
                <span>
                  <RichText text={e.options[i].text} />
                  {(fb || (closed && (sel.includes(i) || e.answer.includes(i)))) && e.options[i].feedback && (
                    <span className={s.optFeedback}>
                      <RichText text={e.options[i].feedback} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {!closed && <Check disabled={sel.length === 0} onClick={check} />}
    </>
  )
}

function TrueFalse({ e, closed, verdict, onSubmit, clearVerdict }: BodyProps & { e: TrueFalseExercise }) {
  const [sel, setSel] = useState<boolean | null>(null)
  return (
    <>
      <div className={s.tf} role="radiogroup">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={sel === v}
            className={s.option}
            data-selected={sel === v}
            data-ok={closed ? e.answer === v : undefined}
            data-wrong={verdict && !verdict.correct && sel === v ? true : undefined}
            disabled={closed}
            onClick={() => {
              clearVerdict()
              setSel(v)
            }}
          >
            <span className={s.optMark} aria-hidden>
              {sel === v ? '●' : '○'}
            </span>
            {v ? 'Verdadero' : 'Falso'}
          </button>
        ))}
      </div>
      {!closed && (
        <Check
          disabled={sel === null}
          onClick={() =>
            onSubmit({
              correct: sel === e.answer,
              fix: 'Buscá la palabra de la afirmación que la vuelve verdadera o falsa (un "siempre", un "no es necesario", un "solo"…).',
            })
          }
        />
      )}
    </>
  )
}

function Order({ e, closed, onSubmit, clearVerdict }: BodyProps & { e: OrderExercise }) {
  const [items, setItems] = useState(() => shuffle(e.items, e.id))
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    clearVerdict()
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    setItems(next)
  }
  const shown = closed ? e.items : items
  return (
    <>
      <ol className={s.order}>
        {shown.map((it, i) => (
          <li key={it} className={s.orderItem} data-ok={closed ? true : undefined}>
            <span className={s.orderNum}>{i + 1}</span>
            <span className={s.orderText}>
              <RichText text={it} />
            </span>
            {!closed && (
              <span className={s.orderBtns}>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir: ${it}`}>
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Bajar: ${it}`}>
                  ↓
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {!closed && (
        <Check
          onClick={() => {
            const ok = items.filter((x, i) => e.items[i] === x).length
            onSubmit({
              correct: ok === items.length,
              good: ok ? `${ok} de ${items.length} pasos están en su lugar.` : undefined,
              fix: 'Pensá qué tiene que existir antes de que pase cada paso (¿quién llama a quién?).',
            })
          }}
        />
      )}
    </>
  )
}

function Match({ e, closed, onSubmit, clearVerdict }: BodyProps & { e: MatchExercise }) {
  const rights = useMemo(() => shuffle(e.pairs.map((p) => p.right), e.id), [e])
  const [sel, setSel] = useState<Record<number, string>>({})
  const [bad, setBad] = useState<number[]>([])
  return (
    <>
      <div className={s.match}>
        {e.pairs.map((p, i) => (
          <label key={i} className={s.matchRow} data-ok={closed ? true : bad.includes(i) ? false : undefined}>
            <span className={s.matchLeft}>
              <RichText text={p.left} />
            </span>
            {closed ? (
              <span className={s.matchAnswer}>
                <RichText text={p.right} />
              </span>
            ) : (
              <select
                value={sel[i] ?? ''}
                onChange={(ev) => {
                  clearVerdict()
                  setBad((b) => b.filter((x) => x !== i))
                  setSel({ ...sel, [i]: ev.target.value })
                }}
                aria-label={`Relacionar con: ${p.left}`}
              >
                <option value="">Elegí…</option>
                {rights.map((r) => (
                  <option key={r} value={r}>
                    {r.replace(/[`*]/g, '')}
                  </option>
                ))}
              </select>
            )}
          </label>
        ))}
      </div>
      {!closed && (
        <Check
          disabled={Object.keys(sel).length < e.pairs.length}
          onClick={() => {
            const wrongIdx = e.pairs.map((p, i) => (sel[i] === p.right ? -1 : i)).filter((i) => i >= 0)
            setBad(wrongIdx)
            const ok = e.pairs.length - wrongIdx.length
            onSubmit({
              correct: wrongIdx.length === 0,
              good: ok ? `${ok} de ${e.pairs.length} relaciones son correctas.` : undefined,
              fix: 'Las filas marcadas en rojo no coinciden. Releé qué problema resuelve cada concepto.',
            })
          }}
        />
      )}
    </>
  )
}

function Classify({ e, closed, onSubmit, clearVerdict }: BodyProps & { e: ClassifyExercise }) {
  const order = useMemo(() => shuffle(e.items.map((_, i) => i), e.id), [e])
  const [sel, setSel] = useState<Record<number, number>>({})
  const [bad, setBad] = useState<number[]>([])
  return (
    <>
      <div className={s.classify}>
        {order.map((i) => {
          const it = e.items[i]
          const value = closed ? it.bucket : sel[i]
          return (
            <div key={i} className={s.classifyRow} data-ok={closed ? true : bad.includes(i) ? false : undefined}>
              <span className={s.classifyText}>
                <RichText text={it.text} />
              </span>
              <span className={s.buckets} role="radiogroup" aria-label={it.text}>
                {e.buckets.map((b, bi) => (
                  <button
                    key={b}
                    type="button"
                    role="radio"
                    aria-checked={value === bi}
                    className={s.bucket}
                    data-selected={value === bi}
                    disabled={closed}
                    onClick={() => {
                      clearVerdict()
                      setBad((x) => x.filter((y) => y !== i))
                      setSel({ ...sel, [i]: bi })
                    }}
                  >
                    {b}
                  </button>
                ))}
              </span>
            </div>
          )
        })}
      </div>
      {!closed && (
        <Check
          disabled={Object.keys(sel).length < e.items.length}
          onClick={() => {
            const wrongIdx = e.items.map((it, i) => (sel[i] === it.bucket ? -1 : i)).filter((i) => i >= 0)
            setBad(wrongIdx)
            const ok = e.items.length - wrongIdx.length
            onSubmit({
              correct: wrongIdx.length === 0,
              good: ok ? `${ok} de ${e.items.length} bien clasificados.` : undefined,
              fix: 'Los marcados en rojo están en otra categoría. Preguntate: ¿de quién es esta responsabilidad?',
            })
          }}
        />
      )}
    </>
  )
}

function Spot({ e, closed, onSubmit, clearVerdict }: BodyProps & { e: SpotExercise }) {
  const [sel, setSel] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  return (
    <>
      <p className={s.multiNote}>Marcá todas las que tienen un problema.</p>
      <ul className={s.options}>
        {e.statements.map((st, i) => {
          const on = sel.includes(i)
          const showWhy = closed || (checked && on)
          return (
            <li key={i}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                className={s.option}
                data-selected={on}
                data-ok={closed ? !st.wrong || on : checked && on ? st.wrong : undefined}
                data-wrong={closed && st.wrong ? true : checked && on && !st.wrong ? true : undefined}
                disabled={closed}
                onClick={() => {
                  clearVerdict()
                  setChecked(false)
                  setSel(on ? sel.filter((x) => x !== i) : [...sel, i])
                }}
              >
                <span className={s.optMark} aria-hidden>
                  {closed ? (st.wrong ? '⚠' : '✓') : on ? '■' : '□'}
                </span>
                <span>
                  <RichText text={st.text} />
                  {showWhy && (
                    <span className={s.optFeedback}>
                      <RichText text={st.why} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {!closed && (
        <Check
          disabled={sel.length === 0}
          onClick={() => {
            setChecked(true)
            const found = sel.filter((i) => e.statements[i].wrong).length
            const falsePos = sel.filter((i) => !e.statements[i].wrong).length
            const total = e.statements.filter((x) => x.wrong).length
            onSubmit({
              correct: found === total && falsePos === 0,
              good: found ? `Detectaste ${found} de ${total} problemas.` : undefined,
              fix: [falsePos && `${falsePos} de las que marcaste son correctas (leé por qué)`, found < total && `quedan ${total - found} sin detectar`]
                .filter(Boolean)
                .join('; '),
            })
          }}
        />
      )}
    </>
  )
}
