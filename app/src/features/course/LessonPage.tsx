import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getConcept, getLesson, lessonExerciseIds } from '../../course'
import { useLearning } from '../../learning/LearningContext'
import { Button, ButtonLink, EmptyState, Pill, Sources } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { Blocks } from '../lesson/Blocks'
import s from './course.module.css'

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const found = getLesson(lessonId)
  const { state, dispatch } = useLearning()

  useEffect(() => {
    if (!found) return
    dispatch({ type: 'lesson/seen', id: found.lesson.id })
    dispatch({ type: 'nav/last', to: `/modulo/${found.module.id}/${found.lesson.id}`, label: `${found.module.code} · ${found.lesson.title}` })
  }, [found, dispatch])

  if (!found) return <EmptyState title="No encontré esa lección" />
  const { lesson, module: m, index } = found
  const prev = m.lessons[index - 1]
  const next = m.lessons[index + 1]
  const done = !!state.lessonsDone[lesson.id]
  const exIds = lessonExerciseIds(lesson)
  const answered = exIds.filter((id) => state.exercises[id]).length

  return (
    <article className={s.lessonPage}>
      <nav className={s.crumbs} aria-label="Ubicación">
        <Link to="/">Recorrido</Link> / <Link to={`/modulo/${m.id}`}>{m.code}</Link> / <span>Lección {index + 1}</span>
      </nav>
      <header className={s.lessonHeader}>
        <span className={s.lessonKicker}>
          {m.code} · Lección {index + 1} de {m.lessons.length} · {lesson.minutes} min
        </span>
        <h1>{lesson.title}</h1>
        <p className={s.lead}>
          <b>Objetivo:</b> <RichText text={lesson.goal} />
        </p>
        <div className={s.conceptTags}>
          {lesson.conceptIds.map((id) => {
            const c = getConcept(id)
            return c ? (
              <Pill key={id} tone="concept">
                ✦ {c.name}
              </Pill>
            ) : null
          })}
        </div>
      </header>

      <Blocks blocks={lesson.blocks} />

      <Sources sources={lesson.sources} />

      <footer className={s.lessonFooter}>
        <div className={s.finishBox} data-done={done}>
          <div>
            <b>{done ? 'Lección estudiada ✓' : '¿Terminaste la lección?'}</b>
            <p className={s.muted}>
              {exIds.length > 0 ? `Ejercicios resueltos: ${answered}/${exIds.length}. ` : ''}
              Marcarla la registra como estudiada (se guarda en el servidor); el dominio lo miden los ejercicios.
            </p>
          </div>
          {done ? (
            <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'lesson/undo', id: lesson.id })}>
              Desmarcar
            </Button>
          ) : (
            <Button variant="success" onClick={() => dispatch({ type: 'lesson/done', id: lesson.id })}>
              ✓ Marcar como estudiada
            </Button>
          )}
        </div>
        <div className={s.pager}>
          {prev ? (
            <ButtonLink to={`/modulo/${m.id}/${prev.id}`} variant="secondary">
              ← {prev.title}
            </ButtonLink>
          ) : (
            <ButtonLink to={`/modulo/${m.id}`} variant="secondary">
              ← Vista previa
            </ButtonLink>
          )}
          {next ? (
            <ButtonLink to={`/modulo/${m.id}/${next.id}`}>{next.title} →</ButtonLink>
          ) : (
            <ButtonLink to={`/modulo/${m.id}`}>Cerrar módulo →</ButtonLink>
          )}
        </div>
      </footer>
    </article>
  )
}
