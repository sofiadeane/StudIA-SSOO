/**
 * Recorrido completo: retomar, objetivo del día, los cuatro niveles de
 * progreso y el mapa de módulos en orden lógico.
 */
import { Link } from 'react-router-dom'
import { exams, modules, totalMinutes } from '../../course'
import { useLearning } from '../../learning/LearningContext'
import { FLAG_LABEL } from '../../learning/mastery'
import { useCourseProgress } from '../../learning/useCourse'
import { ButtonLink, Pill, PriorityBadge, Ring } from '../../ui/primitives'
import { STAGE_LABEL } from './stage'
import s from './course.module.css'

export function HomePage() {
  const { state, setModuleComplete } = useLearning()
  const p = useCourseProgress()
  const nextLesson = (() => {
    for (const m of modules) for (const l of m.lessons) if (!state.lessonsDone[l.id]) return { m, l }
    return null
  })()
  const hours = Math.round(totalMinutes() / 60)

  return (
    <div className={s.page}>
      <section className={s.hero}>
        <div className={s.heroText}>
          <span className={s.heroKicker}>Materia de ejemplo · StudIA</span>
          <h1>Convertí tus contenidos en un recorrido de estudio activo.</h1>
          <p>
            {modules.length} módulos, {hours} h de concentración efectiva, ejercicios en cada lección y {exams.length} simulacros a desarrollar. El dominio se mide con resultados, no con pantallas vistas.
          </p>
          <div className={s.heroActions}>
            {state.last ? (
              <ButtonLink to={state.last.to}>▶ Retomar: {state.last.label}</ButtonLink>
            ) : nextLesson ? (
              <ButtonLink to={`/modulo/${nextLesson.m.id}`}>▶ Empezar por {nextLesson.m.code}</ButtonLink>
            ) : null}
            <ButtonLink to="/plan" variant="ghost" className={s.heroGhost}>
              Ver el plan de 2 días
            </ButtonLink>
          </div>
        </div>
        <div className={s.heroStats}>
          <Level label="Visto" value={p.viewed} hint="Lecciones abiertas" color="var(--theory-c)" />
          <Level label="Estudiado" value={p.studied} hint="Lecciones recorridas y cerradas" color="var(--concept-c)" />
          <Level label="Practicado" value={p.practiced} hint="Ejercicios con al menos un intento" color="var(--activity-c)" />
          <Level label="Demostrado" value={p.demonstrated} hint="Conceptos con buenos resultados en ejercicios y simulacros" color="var(--mastery-c)" />
        </div>
      </section>

      <section className={s.todayRow}>
        <div className={s.todayCard}>
          <h2>Objetivo de hoy</h2>
          <div className={s.goal}>
            <Ring value={p.todayCount / state.dailyGoal} label="Objetivo diario" size={72} color="var(--activity-c)" />
            <p>
              <b>
                {p.todayCount} / {state.dailyGoal}
              </b>{' '}
              ejercicios cerrados hoy.
              <br />
              <span className={s.muted}>Bloques cortos: 25–45 min y pausa. Cambiá el objetivo en Mi progreso.</span>
            </p>
          </div>
        </div>
        <div className={s.todayCard}>
          <h2>Necesita refuerzo</h2>
          {p.weak.length === 0 ? (
            <p className={s.muted}>Todavía no hay señales. Aparecen cuando te equivocás seguido, usás muchas pistas o te cuesta explicar algo por escrito.</p>
          ) : (
            <ul className={s.weakList}>
              {p.weak.slice(0, 4).map((c) => (
                <li key={c.concept.id}>
                  <Link to={`/practica?concepto=${c.concept.id}`}>{c.concept.name}</Link>
                  <span>{c.flags.map((f) => FLAG_LABEL[f]).join(' · ') || 'Resultados bajos'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section>
        <div className={s.sectionHead}>
          <h2>El recorrido</h2>
          <p className={s.muted}>Orden conceptual (no cronológico). Cada módulo tiene vista previa, diagnóstico para saltearlo y práctica. Si ya lo dominás, podés marcarlo como completado.</p>
        </div>
        <ol className={s.moduleGrid}>
          {p.modules.map((mp) => {
            const m = mp.module
            return (
              <li key={m.id} className={s.moduleItem}>
                <Link to={`/modulo/${m.id}`} className={s.moduleCard} data-stage={mp.stage} data-manual={mp.manual || undefined}>
                  <div className={s.mcTop}>
                    <span className={s.mcCode}>{m.code}</span>
                    <PriorityBadge p={m.priority} />
                  </div>
                  <h3>{m.title}</h3>
                  <p>{m.tagline}</p>
                  <div className={s.mcBottom}>
                    <Ring value={mp.mastery} size={44} label={`Dominio de ${m.title}`} />
                    <div className={s.mcMeta}>
                      <span>
                        {mp.lessonsDone}/{mp.lessons} lecciones · {mp.exercisesDone}/{mp.exercises} ej.
                      </span>
                      <span>
                        <Pill tone={mp.stage === 'demostrado' ? 'mastery' : mp.reinforce ? 'warning' : 'neutral'}>{STAGE_LABEL[mp.stage]}</Pill>{' '}
                        <span className={s.muted}>~{Math.round(m.minutes / 6) / 10} h</span>
                      </span>
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  className={s.completeBtn}
                  aria-pressed={mp.manual}
                  onClick={() => setModuleComplete(m.id, !mp.manual)}
                  title={mp.manual ? 'Quitar la marca: el progreso vuelve a calcularse con tus lecciones y ejercicios' : 'Marcar este módulo como 100% completado'}
                >
                  {mp.manual ? `✓ ${m.code} completado a mano · deshacer` : `Marcar ${m.code} como 100% completado`}
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

function Level({ label, value, hint, color }: { label: string; value: number; hint: string; color: string }) {
  return (
    <div className={s.level} title={hint}>
      <Ring value={value} size={60} color={color} label={label} />
      <span>
        <b>{label}</b>
        <small>{hint}</small>
      </span>
    </div>
  )
}
