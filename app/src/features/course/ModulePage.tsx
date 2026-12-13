/**
 * Vista previa del módulo (sección 6.1): síntesis visual, problema,
 * conceptos y relaciones, prerrequisitos, objetivos, relación con el TP,
 * prioridad y tiempo. Ofrece comenzar, diagnóstico o intentar saltearlo.
 */
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getConcept, getModule, modules } from '../../course'
import { useLearning } from '../../learning/LearningContext'
import { FLAG_LABEL, weakPrereqs } from '../../learning/mastery'
import { EXERCISES, useModuleProgress } from '../../learning/useCourse'
import { Button, ButtonLink, Callout, EmptyState, Pill, PriorityBadge, ProgressBar, Ring, SemLabel } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { ConceptMap } from '../diagrams/Diagrams'
import { Exercise } from '../practice/Exercise'
import { STAGE_LABEL, STATUS_LABEL, STATUS_TONE } from './stage'
import s from './course.module.css'

export default function ModulePage() {
  const { moduleId = '' } = useParams()
  const m = getModule(moduleId)
  const mp = useModuleProgress(moduleId)
  const { state, dispatch } = useLearning()
  const navigate = useNavigate()
  if (!m || !mp) return <EmptyState title="No encontré ese módulo" />

  const first = m.lessons.find((l) => !state.lessonsDone[l.id]) ?? m.lessons[0]
  const weakPre = weakPrereqs(m, getConcept, state, EXERCISES)
  const rec = state.modules[m.id]
  const idx = modules.findIndex((x) => x.id === m.id)
  const next = modules[idx + 1]
  const practice = m.exercises.filter((e) => !m.lessons.some((l) => l.blocks.some((b) => (b.type === 'exercise' && b.ids.includes(e.id)) || (b.type === 'case' && b.exerciseIds.includes(e.id)))))

  return (
    <div className={s.page}>
      <nav className={s.crumbs} aria-label="Ubicación">
        <Link to="/">Recorrido</Link> / <span>{m.code}</span>
      </nav>

      <header className={s.modHeader}>
        <div>
          <div className={s.modBadges}>
            <span className={s.mcCode}>{m.code}</span>
            <PriorityBadge p={m.priority} />
            <Pill>~{m.minutes} min efectivos</Pill>
            <Pill tone={mp.stage === 'demostrado' ? 'mastery' : 'neutral'}>{STAGE_LABEL[mp.stage]}</Pill>
          </div>
          <h1>{m.title}</h1>
          <p className={s.lead}>{m.tagline}</p>
        </div>
        <Ring value={mp.mastery} size={88} label="Dominio demostrado del módulo" />
      </header>

      <div className={s.actionsBar}>
        <ButtonLink to={`/modulo/${m.id}/${first.id}`}>{mp.lessonsSeen ? '▶ Continuar' : '▶ Comenzar'}: {first.title}</ButtonLink>
        <ButtonLink to={`/modulo/${m.id}/diagnostico`} variant="secondary">
          Evaluación diagnóstica
        </ButtonLink>
        <Button
          variant="ghost"
          onClick={() => {
            dispatch({ type: 'module/skip-attempt', id: m.id })
            navigate(`/modulo/${m.id}/diagnostico?saltear=1`)
          }}
        >
          Ya lo sé: intentar saltearlo
        </Button>
      </div>
      {rec?.diagnostic !== undefined && (
        <Callout tone={rec.diagnostic >= 0.8 ? 'exam' : 'tip'} title={`Último diagnóstico: ${Math.round(rec.diagnostic * 100)}%`}>
          {rec.diagnostic >= 0.8
            ? 'Demostraste dominio suficiente para avanzar. El módulo sigue en tu registro: podés volver cuando quieras, y los simulacros lo van a volver a evaluar.'
            : 'Te conviene estudiarlo. Empezá por las lecciones donde fallaste en el diagnóstico.'}
        </Callout>
      )}
      {weakPre.length > 0 && (
        <Callout tone="warning" title="Antes de seguir, reforzá estos prerrequisitos">
          {weakPre.map((c, i) => (
            <span key={c.concept.id}>
              {i > 0 && ' · '}
              <Link to={`/practica?concepto=${c.concept.id}`}>{c.concept.name}</Link>
            </span>
          ))}
        </Callout>
      )}

      <section className={s.previewGrid}>
        <div className={s.previewMain}>
          <SemLabel sem="relation">El problema que resuelve</SemLabel>
          <p className={s.problemText}>
            <RichText text={m.problem} />
          </p>
          <ConceptMap block={m.map} />
        </div>
        <aside className={s.previewSide}>
          <div>
            <h3>Al terminar vas a poder…</h3>
            <ul className={s.checkList}>
              {m.outcomes.map((o) => (
                <li key={o}>
                  <RichText text={o} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Necesitás saber</h3>
            <ul className={s.plainList}>
              {m.prereqKnowledge.map((o) => (
                <li key={o}>
                  <RichText text={o} />
                </li>
              ))}
              {m.prereqModules.map((id) => {
                const pm = getModule(id)
                return pm ? (
                  <li key={id}>
                    <Link to={`/modulo/${id}`}>
                      {pm.code} · {pm.title}
                    </Link>
                  </li>
                ) : null
              })}
            </ul>
          </div>
          <div>
            <h3>Prácticas y TP</h3>
            <p>
              <RichText text={m.practiceLink} />
            </p>
          </div>
          <div>
            <h3>Prioridad para el parcial</h3>
            <p>
              <RichText text={m.priorityWhy} />
            </p>
          </div>
          <p className={s.muted}>Se enseñó en: {m.classes.join(' · ')}</p>
        </aside>
      </section>

      <section>
        <h2 className={s.h2}>Lecciones</h2>
        <ol className={s.lessonList}>
          {m.lessons.map((l, i) => {
            const done = !!state.lessonsDone[l.id]
            const seen = !!state.lessonsSeen[l.id]
            return (
              <li key={l.id}>
                <Link to={`/modulo/${m.id}/${l.id}`} className={s.lessonRow} data-done={done}>
                  <span className={s.lessonNum}>{done ? '✓' : i + 1}</span>
                  <span>
                    <b>{l.title}</b>
                    <small>{l.goal}</small>
                  </span>
                  <span className={s.lessonMeta}>
                    {l.minutes} min · {done ? 'estudiada' : seen ? 'vista' : 'pendiente'}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      <section>
        <h2 className={s.h2}>Conceptos clave y tu dominio</h2>
        <div className={s.conceptGrid}>
          {mp.concepts.map((c) => (
            <div key={c.concept.id} className={s.conceptCard}>
              <div className={s.conceptTop}>
                <b>{c.concept.name}</b>
                <Pill tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Pill>
              </div>
              <p>
                <RichText text={c.concept.definition} />
              </p>
              {c.evidence > 0 && <ProgressBar value={c.score} label={`${c.evidence} ejercicio(s)`} color={c.score >= 0.75 ? 'var(--mastery-c)' : c.score >= 0.5 ? 'var(--relation-c)' : 'var(--warning-c)'} />}
              {c.flags.length > 0 && <p className={s.flags}>{c.flags.map((f) => FLAG_LABEL[f]).join(' · ')}</p>}
            </div>
          ))}
        </div>
      </section>

      {practice.length > 0 && (
        <section>
          <h2 className={s.h2}>Práctica extra del módulo</h2>
          <p className={s.muted}>Ejercicios que no aparecen dentro de las lecciones: ideales para el repaso o después del diagnóstico.</p>
          <div className={s.exStack}>
            {practice.map((e, i) => (
              <Exercise key={e.id} exercise={e} index={i + 1} />
            ))}
          </div>
        </section>
      )}

      {next && (
        <div className={s.nextBox}>
          <span className={s.muted}>Siguiente módulo</span>
          <Link to={`/modulo/${next.id}`}>
            {next.code} · {next.title} →
          </Link>
        </div>
      )}
    </div>
  )
}
