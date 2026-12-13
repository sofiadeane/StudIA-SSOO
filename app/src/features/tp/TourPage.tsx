/**
 * Recorrido guiado: un paso por pantalla, con la estructura
 * 🎯 objetivo → 📁 archivo → 🔎 código → 💡 explicación → 🔗 dependencias → 🧠 por qué → 🎤 defensa.
 */
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getConcept, getTour } from '../../course'
import { shortPath } from '../../course/tpSnapshot'
import { useLearning } from '../../learning/LearningContext'
import { Button, ButtonLink, EmptyState, Tag } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { TpCode } from './TpCode'
import s from './tp.module.css'

export default function TourPage() {
  const { tourId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const tour = getTour(tourId)
  const { state, dispatch } = useLearning()
  const step = Math.max(0, Math.min((tour?.steps.length ?? 1) - 1, Number(params.get('paso') ?? 1) - 1))
  const [revealed, setRevealed] = useState(false)

  const go = (i: number) => {
    setRevealed(false)
    setParams({ paso: String(i + 1) }, { replace: true })
  }

  useEffect(() => {
    if (tour) dispatch({ type: 'lesson/seen', id: `tour:${tour.id}:${step}` })
  }, [tour, step, dispatch])

  // ← / → para moverse entre pasos (si no se está escribiendo en un input).
  useEffect(() => {
    if (!tour) return
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return
      if (e.key === 'ArrowRight' && step < tour.steps.length - 1) go(step + 1)
      if (e.key === 'ArrowLeft' && step > 0) go(step - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!tour)
    return (
      <EmptyState title="No encontramos ese recorrido">
        <ButtonLink to="/tp">Ver recorridos</ButtonLink>
      </EmptyState>
    )

  const current = tour.steps[step]
  const seen = new Set(tour.steps.map((_, i) => i).filter((i) => state.lessonsSeen[`tour:${tour.id}:${i}`]))
  const last = step === tour.steps.length - 1

  return (
    <div className={s.tourLayout}>
      <aside className={s.tourSide}>
        <p className={s.crumbs}>
          <Link to="/tp">Entender el TP</Link> / Recorrido
        </p>
        <h1 className={s.tourTitle}>
          {tour.emoji} {tour.title}
        </h1>
        <div className={s.goal}>
          <strong>🎯 Objetivo</strong>
          <p>
            <RichText text={tour.goal} />
          </p>
        </div>
        <ol className={s.stepList}>
          {tour.steps.map((st, i) => (
            <li key={i}>
              <button type="button" className={s.stepBtn} data-active={i === step} data-seen={seen.has(i)} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                <span className={s.stepNum}>{seen.has(i) && i !== step ? '✓' : i + 1}</span>
                <span>{st.title}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={s.tagWrap}>
          {tour.conceptIds.map((id) => {
            const c = getConcept(id)
            return c ? (
              <Tag key={id} to={`/modulo/${c.moduleId}`}>
                {c.name}
              </Tag>
            ) : null
          })}
        </div>
      </aside>

      <section className={s.stepCard} aria-live="polite" key={step}>
        <header className={s.stepHead}>
          <span className={s.stepBadge}>
            Paso {step + 1} / {tour.steps.length}
          </span>
          <h2>{current.title}</h2>
        </header>

        <div className={s.stepRow}>
          <span className={s.stepLabel}>📁 Archivo</span>
          <Link to={`/tp/archivo?path=${encodeURIComponent(current.ref.file)}&line=${current.ref.lines?.[0] ?? 1}`} className={s.filePill}>
            {shortPath(current.ref.file)}
            {current.ref.lines && `:${current.ref.lines[0]}-${current.ref.lines[1]}`}
          </Link>
        </div>

        <div className={s.stepRow}>
          <span className={s.stepLabel}>🔎 Qué mirar</span>
          <p>{current.look}</p>
        </div>

        <TpCode tpRef={current.ref} context={3} showOpen={false} maxHeight={420} />

        <div className={s.stepRow}>
          <span className={s.stepLabel}>💡 Qué está pasando</span>
          <p>{current.explanation}</p>
        </div>
        {current.calls && (
          <div className={s.stepRow}>
            <span className={s.stepLabel}>🔗 Quién llama a quién</span>
            <p className={s.calls}>{current.calls}</p>
          </div>
        )}
        {current.why && (
          <div className={s.stepRow}>
            <span className={s.stepLabel}>🧠 Por qué</span>
            <p>{current.why}</p>
          </div>
        )}
        {current.defense && (
          <div className={s.defenseBox}>
            <span className={s.stepLabel}>🎤 Te podrían preguntar</span>
            {revealed ? (
              <p>{current.defense}</p>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>
                Pensá primero qué te preguntarían… y tocá para ver
              </Button>
            )}
          </div>
        )}

        <footer className={s.stepNav}>
          <Button variant="secondary" onClick={() => go(step - 1)} disabled={step === 0}>
            ← Anterior
          </Button>
          <span className={s.kbdHint}>Usá ← → del teclado</span>
          {last ? (
            <ButtonLink to="/simulacros" variant="success">
              ✎ Practicar con un simulacro
            </ButtonLink>
          ) : (
            <Button onClick={() => go(step + 1)}>Siguiente →</Button>
          )}
        </footer>
      </section>
    </div>
  )
}
