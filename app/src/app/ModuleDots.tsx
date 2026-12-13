/**
 * Grilla 3×4 de la tarjeta de progreso: un círculo por cada uno de los 12
 * primeros módulos. Cada círculo se va llenando (como una torta) con la
 * fracción de lecciones estudiadas; un módulo marcado a mano queda lleno.
 */
import { NavLink } from 'react-router-dom'
import type { ModuleProgress } from '../learning/mastery'
import s from './Layout.module.css'

export function ModuleDots({ modules }: { modules: ModuleProgress[] }) {
  const first = modules.slice(0, 12)
  const done = first.filter((m) => m.completion >= 1).length
  return (
    <div className={s.dotsWrap}>
      <div className={s.sideRow}>
        <span>Módulos completos</span>
        <b>
          {done}/{first.length}
        </b>
      </div>
      <ul className={s.dots} aria-label="Avance por módulo (lecciones estudiadas)">
        {first.map((mp) => {
          const pct = Math.round(mp.completion * 100)
          const full = pct >= 100
          const label = `${mp.module.code} · ${mp.module.title}: ${mp.manual ? 'completado a mano' : `${mp.lessonsDone} de ${mp.lessons} lecciones`}`
          return (
            <li key={mp.module.id}>
              <NavLink
                to={`/modulo/${mp.module.id}`}
                className={s.dot}
                data-full={full || undefined}
                data-started={pct > 0 || undefined}
                style={{ ['--p' as string]: `${pct}%` }}
                aria-label={label}
                title={label}
              >
                <span aria-hidden>{full ? '✓' : mp.module.code.replace(/^M/, '')}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
