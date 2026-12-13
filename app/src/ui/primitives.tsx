/**
 * Primitivas del design system. Sin lógica de dominio.
 * Los colores semánticos siempre van con ícono + etiqueta (nunca solo color).
 */
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Priority, Semantic, SourceRef } from '../course/model'
import s from './primitives.module.css'

export const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ')

// ─── Semántica ──────────────────────────────────────────────────────────

export const SEM: Record<Semantic, { icon: string; label: string }> = {
  theory: { icon: '◆', label: 'Teoría' },
  concept: { icon: '✦', label: 'Concepto clave' },
  code: { icon: '</>', label: 'Implementación' },
  relation: { icon: '⇄', label: 'Relación' },
  warning: { icon: '!', label: 'Error frecuente' },
  activity: { icon: '▶', label: 'Actividad' },
  mastery: { icon: '✓', label: 'Evaluación' },
}

/** Variables CSS de un color semántico, para usar en style. */
export const semVars = (sem: Semantic): CSSProperties =>
  ({ '--sem-c': `var(--${sem}-c)`, '--sem-bg': `var(--${sem}-bg)`, '--sem-ink': `var(--${sem}-ink)` }) as CSSProperties

export function SemLabel({ sem, children }: { sem: Semantic; children?: ReactNode }) {
  return (
    <span className={s.semLabel} style={semVars(sem)}>
      <span className={s.semIcon} aria-hidden>
        {SEM[sem].icon}
      </span>
      {children ?? SEM[sem].label}
    </span>
  )
}

// ─── Botones ────────────────────────────────────────────────────────────

type Variant = 'primary' | 'secondary' | 'ghost' | 'success'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'md' | 'sm'
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={cx(s.btn, s[variant], size === 'sm' && s.sm, className)} {...rest} />
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  children,
  className,
}: {
  to: string
  variant?: Variant
  size?: 'md' | 'sm'
  children: ReactNode
  className?: string
}) {
  return (
    <Link to={to} className={cx(s.btn, s[variant], size === 'sm' && s.sm, className)}>
      {children}
    </Link>
  )
}

// ─── Progreso ───────────────────────────────────────────────────────────

export function ProgressBar({
  value,
  label,
  color,
  showValue = true,
}: {
  value: number
  label?: string
  color?: string
  showValue?: boolean
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <div className={s.bar}>
      {(label || showValue) && (
        <div className={s.barHead}>
          <span>{label}</span>
          {showValue && <span>{pct}%</span>}
        </div>
      )}
      <div className={s.track} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={s.fill} style={{ width: `${pct}%`, ...(color ? ({ '--bar-color': color } as CSSProperties) : null) }} />
      </div>
    </div>
  )
}

/** Anillo de progreso con el valor en el centro. */
export function Ring({ value, size = 64, color = 'var(--mastery-c)', label }: { value: number; size?: number; color?: string; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  const r = 15.5
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" role="img" aria-label={`${label}: ${pct}%`} className={s.ring}>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--paper-2)" strokeWidth="3.5" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * c} ${c}`}
        transform="rotate(-90 18 18)"
      />
      <text x="18" y="21.5" textAnchor="middle" className={s.ringText}>
        {pct}%
      </text>
    </svg>
  )
}

// ─── Badges ─────────────────────────────────────────────────────────────

const PRIORITY: Record<Priority, { label: string; icon: string }> = {
  fundamental: { label: 'Fundamental', icon: '▲▲▲' },
  importante: { label: 'Importante', icon: '▲▲' },
  complementario: { label: 'Complementario', icon: '▲' },
  contextual: { label: 'Contextual', icon: '·' },
}

export function PriorityBadge({ p }: { p: Priority }) {
  return (
    <span className={s.priority} style={{ '--p': `var(--p-${p})` } as CSSProperties} title={`Prioridad para el parcial: ${PRIORITY[p].label}`}>
      <span aria-hidden className={s.pIcon}>
        {PRIORITY[p].icon}
      </span>
      {PRIORITY[p].label}
    </span>
  )
}

export function Pill({ children, tone = 'neutral', title }: { children: ReactNode; tone?: Semantic | 'neutral' | 'dark'; title?: string }) {
  const style = tone === 'neutral' || tone === 'dark' ? undefined : semVars(tone)
  return (
    <span className={cx(s.pill, tone === 'dark' && s.pillDark, tone !== 'neutral' && tone !== 'dark' && s.pillSem)} style={style} title={title}>
      {children}
    </span>
  )
}

export function Tag({ children, to }: { children: ReactNode; to?: string; bg?: string }) {
  if (to)
    return (
      <Link to={to} className={s.pill}>
        {children}
      </Link>
    )
  return <span className={s.pill}>{children}</span>
}

// ─── Callout ────────────────────────────────────────────────────────────

const CALLOUT: Record<string, { sem: Semantic; title: string; icon: string }> = {
  tip: { sem: 'relation', title: 'Para conectar', icon: '⇄' },
  warning: { sem: 'warning', title: 'Error frecuente', icon: '!' },
  prof: { sem: 'theory', title: 'Lo que remarcó la cátedra', icon: '◆' },
  verify: { sem: 'relation', title: 'Discrepancia / vigencia incierta', icon: '?' },
  extension: { sem: 'concept', title: 'Ampliación (no es de la cátedra)', icon: '+' },
  exam: { sem: 'mastery', title: 'Así se pregunta en el parcial', icon: '✎' },
}

export function Callout({
  tone,
  title,
  children,
  source,
}: {
  tone: keyof typeof CALLOUT
  title?: string
  children: ReactNode
  source?: SourceRef
}) {
  const c = CALLOUT[tone]
  return (
    <aside className={s.callout} style={semVars(c.sem)}>
      <span className={s.calloutIcon} aria-hidden>
        {c.icon}
      </span>
      <div>
        <div className={s.calloutTitle}>{title ?? c.title}</div>
        <div className={s.calloutBody}>{children}</div>
        {source && <SourceLine source={source} />}
      </div>
    </aside>
  )
}

// ─── Fuentes ────────────────────────────────────────────────────────────

const SOURCE_ICON: Record<SourceRef['kind'], string> = {
  teorica: 'T',
  practica: 'P',
  bitacora: 'B',
  slides: 'S',
  repo: '⎇',
  tp: 'TP',
  examen: 'E',
  apunte: 'A',
  ampliacion: '+',
}

export function SourceLine({ source }: { source: SourceRef }) {
  return (
    <div className={s.sourceLine} title={source.file}>
      Fuente: <b>{source.label}</b>
      {source.anchor ? ` — ${source.anchor}` : ''}
    </div>
  )
}

export function Sources({ sources }: { sources: SourceRef[] }) {
  if (sources.length === 0) return null
  return (
    <details className={s.sources}>
      <summary>Fuentes de esta lección ({sources.length})</summary>
      <ul>
        {sources.map((src, i) => (
          <li key={i}>
            <span className={s.srcKind} aria-hidden>
              {SOURCE_ICON[src.kind]}
            </span>
            <span>
              <b>{src.label}</b>
              {src.anchor && <span className={s.srcAnchor}> — {src.anchor}</span>}
              {src.file && <code className={s.srcFile}>{src.file}</code>}
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}

// ─── Layout de página ───────────────────────────────────────────────────

export function PageHeader({ kicker, title, lead, aside }: { kicker?: ReactNode; title: ReactNode; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <header className={s.pageHeader}>
      <div>
        {kicker && <span className={s.kicker}>{kicker}</span>}
        <h1 className={s.pageTitle}>{title}</h1>
        {lead && <p className={s.pageLead}>{lead}</p>}
      </div>
      {aside}
    </header>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode; art?: ReactNode }) {
  return (
    <div className={s.empty}>
      <h3>{title}</h3>
      {children}
    </div>
  )
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx(s.card, className)} style={style}>
      {children}
    </div>
  )
}

export function Stat({ value, label, hint }: { value: ReactNode; label: string; hint?: string }) {
  return (
    <div className={s.stat} title={hint}>
      <span className={s.statValue}>{value}</span>
      <span className={s.statLabel}>{label}</span>
    </div>
  )
}
