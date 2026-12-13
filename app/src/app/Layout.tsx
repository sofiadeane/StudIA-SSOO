import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLearning } from '../learning/LearningContext'
import { useProfileSession } from '../learning/profiles'
import { useCourseProgress } from '../learning/useCourse'
import { FocusTimer } from './FocusTimer'
import { ModuleDots } from './ModuleDots'
import { useModuleFinishSound } from './useModuleFinishSound'
import s from './Layout.module.css'

const NAV = [
  { to: '/', label: 'Recorrido', icon: '◎', end: true },
  { to: '/plan', label: 'Plan de estudio', icon: '▦' },
  { to: '/practica', label: 'Práctica y repaso', icon: '▶' },
  { to: '/simulacros', label: 'Simulacros', icon: '✎' },
  { to: '/progreso', label: 'Mi progreso', icon: '✓' },
  { to: '/tp', label: 'Explorar el TP', icon: '</>' },
  { to: '/glosario', label: 'Glosario', icon: '✦' },
  { to: '/cobertura', label: 'Cobertura', icon: '▤' },
]

function Loading() {
  return (
    <div role="status" className={s.loading}>
      <span className={s.spinner} aria-hidden />
      <span className="visually-hidden">Cargando…</span>
    </div>
  )
}

export function Layout() {
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const p = useCourseProgress()
  const { sync, ready } = useLearning()
  const { profile, changeProfile } = useProfileSession()
  useModuleFinishSound(p.modules, ready)

  useEffect(() => {
    window.scrollTo(0, 0)
    setOpen(false)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [location.pathname])

  const goal = p.todayCount
  return (
    <div className={s.shell}>
      <a href="#main" className={s.skip}>
        Saltar al contenido
      </a>
      <header className={s.topbar}>
        <NavLink to="/" className={s.brandSm}>
          Studia<span>·base</span>
        </NavLink>
        <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </header>
      <aside id="sidebar" className={s.sidebar} data-open={open}>
        <NavLink to="/" className={s.brand} aria-label="Studia — inicio">
          <span className={s.logo} aria-hidden>
            S
          </span>
          <span>
            Studia
            <small>Plantilla de estudio · Curso adaptable</small>
          </span>
        </NavLink>

        <nav aria-label="Secciones" className={s.nav}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `${s.navItem} ${isActive ? s.active : ''}`}>
              <span className={s.navIcon} aria-hidden>
                {n.icon}
              </span>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className={s.side}>
          <button type="button" className={s.profileButton} onClick={changeProfile} title="Cambiar perfil">
            <span>Perfil activo</span><b>{profile.displayName}</b>
          </button>
          <div className={s.sideRow}>
            <span>Dominio demostrado</span>
            <b>{Math.round(p.demonstrated * 100)}%</b>
          </div>
          <div className={s.sideBar}>
            <span style={{ width: `${Math.round(p.demonstrated * 100)}%` }} />
          </div>
          <ModuleDots modules={p.modules} />
          <div className={s.sideRow}>
            <span>Ejercicios hoy</span>
            <b>{goal}</b>
          </div>
          <div className={s.sync} data-status={sync.status} role="status">
            {sync.status === 'servidor' && `✓ Guardado en el servidor${sync.savedAt ? ` · ${new Date(sync.savedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}` : ''}`}
            {sync.status === 'guardando' && 'Guardando…'}
            {sync.status === 'cargando' && 'Conectando…'}
            {sync.status === 'solo-local' && '! Sin servidor: guardado solo en este navegador'}
          </div>
          {p.streak > 1 && (
            <div className={s.sideRow}>
              <span>Racha</span>
              <b>{p.streak} días</b>
            </div>
          )}
        </div>
        <FocusTimer />
      </aside>
      {open && <button type="button" className={s.scrim} aria-label="Cerrar menú" onClick={() => setOpen(false)} />}

      <main id="main" tabIndex={-1} className={s.main}>
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
