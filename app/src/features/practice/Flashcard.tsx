/**
 * Flashcard con autoevaluación y sonido.
 *   1. Leés (o escuchás 🔊) el frente y respondés en voz alta, como en el oral.
 *   2. Girás la tarjeta (sonido de giro) y comparás con el dorso.
 *   3. Te calificás: la sabía (arpegio) · a medias · no la sabía (sonido de error).
 * El resultado alimenta el dominio igual que cualquier ejercicio.
 */
import { useEffect, useState } from 'react'
import type { FlashcardExercise } from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { preferences } from '../../course/preferences'
import { playFx, playSound, speak, stopSpeaking } from '../../app/sounds'
import { Button, Pill } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import s from './flashcard.module.css'

type Rating = 'si' | 'medias' | 'no'
const SCORE: Record<Rating, number> = { si: 1, medias: 0.5, no: 0 }

export function Flashcard({
  exercise: e,
  index,
  onClosed,
}: {
  exercise: FlashcardExercise
  index?: number
  onClosed?: (score: number) => void
}) {
  const { state, dispatch } = useLearning()
  const prev = state.exercises[e.id]
  const [flipped, setFlipped] = useState(false)
  const [hint, setHint] = useState(false)
  const [rating, setRating] = useState<Rating | null>(null)

  useEffect(() => () => stopSpeaking(), [])

  const flip = () => {
    playFx('flip')
    setFlipped(true)
  }

  const rate = (r: Rating) => {
    setRating(r)
    if (r === 'si') playFx('ok')
    else if (r === 'medias') playFx('half')
    else playSound('fail')
    const score = Math.max(0, SCORE[r] - (hint && r !== 'no' ? 0.2 : 0))
    dispatch({
      type: 'exercise/close',
      outcome: { id: e.id, score, solved: r !== 'no', firstTry: r === 'si', hint, revealed: r === 'no', wrongAttempts: r === 'si' ? 0 : 1, attempts: 1, helpLevel: r === 'no' ? 'original_solution' : hint ? 'conceptual_hint' : 'none' },
    })
    onClosed?.(score)
  }

  const restart = () => {
    setFlipped(false)
    setHint(false)
    setRating(null)
  }

  const backText = [e.answer, ...(e.points ?? [])].join('. ')

  return (
    <article className={s.card} data-flipped={flipped} data-rating={rating ?? undefined}>
      <header className={s.head}>
        <span className={s.kicker}>
          <span className={s.icon} aria-hidden>
            ⧉
          </span>
          {index !== undefined ? `Flashcard ${index}` : 'Flashcard'}
        </span>
        <span className={s.meta}>
          <span title="Dificultad" aria-label={`Dificultad ${e.difficulty} de 3`}>
            {'●'.repeat(e.difficulty)}
            <span className={s.dim}>{'●'.repeat(3 - e.difficulty)}</span>
          </span>
          {prev && (
            <Pill tone={prev.lastScore >= 0.75 ? 'mastery' : prev.lastScore >= 0.5 ? 'relation' : 'warning'} title="Tu última autoevaluación">
              último: {Math.round(prev.lastScore * 100)}%
            </Pill>
          )}
        </span>
      </header>

      <div className={s.face}>
        {e.context && (
          <p className={s.context}>
            <RichText text={e.context} />
          </p>
        )}
        <p className={s.prompt}>
          <RichText text={e.prompt} />
        </p>
        {preferences.speech && (
          <button type="button" className={s.speak} onClick={() => speak(`${e.context ?? ''} ${e.prompt}`)} aria-label="Escuchar la pregunta">
            🔊
          </button>
        )}
      </div>

      {!flipped && (
        <>
          {hint && (
            <div className={s.hint}>
              <b>Pista:</b> <RichText text={e.hint} />
            </div>
          )}
          <p className={s.instr}>Respondé (en voz alta o mentalmente) y después girá la tarjeta.</p>
          <div className={s.row}>
            <Button onClick={flip}>↻ Girar tarjeta</Button>
            {!hint && (
              <Button size="sm" variant="ghost" onClick={() => setHint(true)}>
                💡 Pista
              </Button>
            )}
          </div>
        </>
      )}

      {flipped && (
        <div className={s.back}>
          <div className={s.backHead}>
            <span>Dorso</span>
            {preferences.speech && (
              <button type="button" className={s.speak} onClick={() => speak(backText)} aria-label="Escuchar la respuesta">
                🔊
              </button>
            )}
          </div>
          <p className={s.answer}>
            <RichText text={e.answer} />
          </p>
          {e.points && e.points.length > 0 && (
            <ul className={s.points}>
              {e.points.map((p, i) => (
                <li key={i}>
                  <RichText text={p} />
                </li>
              ))}
            </ul>
          )}
          {e.explanation && (
            <p className={s.why}>
              <b>Por qué / cómo decirlo en el examen:</b> <RichText text={e.explanation} />
            </p>
          )}
          {!rating ? (
            <div className={s.rateRow} role="group" aria-label="¿Cómo te fue?">
              <span className={s.rateQ}>¿Cómo te fue?</span>
              <button type="button" className={s.rate} data-r="no" onClick={() => rate('no')}>
                ✗ No la sabía
              </button>
              <button type="button" className={s.rate} data-r="medias" onClick={() => rate('medias')}>
                ≈ A medias
              </button>
              <button type="button" className={s.rate} data-r="si" onClick={() => rate('si')}>
                ✓ La sabía
              </button>
            </div>
          ) : (
            <div className={s.rateRow}>
              <Pill tone={rating === 'si' ? 'mastery' : rating === 'medias' ? 'relation' : 'warning'}>
                {rating === 'si' ? 'La sabías' : rating === 'medias' ? 'A medias: volvé a verla' : 'A reforzar: aparece en "Revisar errores"'}
              </Pill>
              <Button size="sm" variant="secondary" onClick={restart}>
                ↻ Otra vez
              </Button>
            </div>
          )}
        </div>
      )}
    </article>
  )
}
