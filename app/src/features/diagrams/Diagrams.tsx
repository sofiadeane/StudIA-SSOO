/**
 * Diagramas pedagógicos en SVG/HTML, sin dependencias:
 * - ConceptMap: mapa conceptual sobre una grilla (click → detalle)
 * - Sequence: diagrama de secuencia (paso a paso)
 * - Flow: cadena de componentes con simulación de un pedido
 */
import { useMemo, useState, type CSSProperties } from 'react'
import type { ConceptMapBlock, CycleBlock, FlowBlock, GanttBlock, Semantic, SequenceBlock } from '../../course/model'
import { Button, semVars } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import s from './Diagrams.module.css'

// ─── Mapa conceptual ────────────────────────────────────────────────────

const CELL_W = 240
const CELL_H = 104
const NODE_W = 160
const NODE_H = 52

export function ConceptMap({ block, compact }: { block: ConceptMapBlock; compact?: boolean }) {
  const [sel, setSel] = useState<string | null>(null)
  const cols = Math.max(...block.nodes.map((n) => n.col)) + 1
  const rows = Math.max(...block.nodes.map((n) => n.row)) + 1
  const W = cols * CELL_W
  const H = rows * CELL_H
  const pos = useMemo(
    () => new Map(block.nodes.map((n) => [n.id, { x: n.col * CELL_W + CELL_W / 2, y: n.row * CELL_H + CELL_H / 2 }])),
    [block.nodes],
  )
  const selected = block.nodes.find((n) => n.id === sel)
  const hasDetails = block.nodes.some((n) => n.detail)

  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.caption}>{block.title}</figcaption>}
      <div className={s.mapScroll}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={s.mapSvg}
          style={{ minWidth: compact ? Math.min(W, 520) : Math.min(W, 640) }}
          role="img"
          aria-label={`Mapa conceptual: ${block.nodes.map((n) => n.label).join(', ')}`}
        >
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-mute)" />
            </marker>
          </defs>
          {block.edges.map((e, i) => {
            const a = pos.get(e.from)
            const b = pos.get(e.to)
            if (!a || !b) return null
            const [x1, y1, x2, y2] = clip(a, b)
            const active = sel && (e.from === sel || e.to === sel)
            return (
              <g key={i} className={s.edge} data-active={!!active} data-dim={!!sel && !active}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} markerEnd="url(#arr)" />
                {e.label && (
                  <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 5} textAnchor="middle" className={s.edgeLabel}>
                    {e.label}
                  </text>
                )}
              </g>
            )
          })}
          {block.nodes.map((n) => {
            const p = pos.get(n.id)!
            const sem: Semantic = n.semantic ?? 'theory'
            return (
              <g
                key={n.id}
                className={s.node}
                data-active={sel === n.id}
                data-dim={!!sel && sel !== n.id}
                style={semVars(sem)}
                tabIndex={n.detail ? 0 : -1}
                role={n.detail ? 'button' : undefined}
                aria-label={n.label}
                onClick={() => n.detail && setSel(sel === n.id ? null : n.id)}
                onKeyDown={(ev) => {
                  if ((ev.key === 'Enter' || ev.key === ' ') && n.detail) {
                    ev.preventDefault()
                    setSel(sel === n.id ? null : n.id)
                  }
                }}
              >
                <rect x={p.x - NODE_W / 2} y={p.y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={12} />
                <foreignObject x={p.x - NODE_W / 2 + 6} y={p.y - NODE_H / 2 + 4} width={NODE_W - 12} height={NODE_H - 8}>
                  <div className={s.nodeText}>{n.label}</div>
                </foreignObject>
              </g>
            )
          })}
        </svg>
      </div>
      {hasDetails && (
        <div className={s.mapDetail} aria-live="polite">
          {selected ? (
            <>
              <b>{selected.label}:</b> <RichText text={selected.detail ?? ''} />
            </>
          ) : (
            <span className={s.muted}>Tocá un concepto para ver cómo se relaciona.</span>
          )}
        </div>
      )}
    </figure>
  )
}

/** Recorta la línea al borde de los rectángulos de origen y destino. */
function clip(a: { x: number; y: number }, b: { x: number; y: number }): [number, number, number, number] {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const f = (p: { x: number; y: number }, sx: number, sy: number) => {
    const tx = dx === 0 ? Infinity : (NODE_W / 2 + 4) / Math.abs(dx)
    const ty = dy === 0 ? Infinity : (NODE_H / 2 + 4) / Math.abs(dy)
    const t = Math.min(tx, ty)
    return [p.x + sx * dx * t, p.y + sy * dy * t]
  }
  const [x1, y1] = f(a, 1, 1)
  const [x2, y2] = f(b, -1, -1)
  return [x1, y1, x2, y2]
}

// ─── Secuencia ──────────────────────────────────────────────────────────

export function Sequence({ block }: { block: SequenceBlock }) {
  const [step, setStep] = useState<number>(block.messages.length)
  const n = block.actors.length
  const colW = 100 / n
  const idx = new Map(block.actors.map((a, i) => [a.id, i]))
  const playing = step < block.messages.length
  const current = playing ? block.messages[step] : null

  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.caption}>{block.title}</figcaption>}
      <div className={s.seqScroll}>
        <div className={s.seq} style={{ minWidth: n * 130 }}>
          <div className={s.seqActors} style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {block.actors.map((a) => (
              <div key={a.id} className={s.actor} style={semVars(a.semantic ?? 'theory')}>
                {a.label}
              </div>
            ))}
          </div>
          <ol className={s.seqBody}>
            {block.actors.map((a, i) => (
              <span key={a.id} className={s.lifeline} style={{ left: `${colW * i + colW / 2}%` }} aria-hidden />
            ))}
            {block.messages.map((m, i) => {
              const f = idx.get(m.from) ?? 0
              const t = idx.get(m.to) ?? 0
              const left = Math.min(f, t) * colW + colW / 2
              const width = Math.abs(t - f) * colW
              const self = f === t
              const visible = i <= step || !playing
              return (
                <li key={i} className={s.msg} data-visible={visible} data-current={playing && i === step}>
                  <span className={s.msgNum}>{i + 1}</span>
                  <div
                    className={s.arrowRow}
                    data-reply={!!m.reply}
                    data-dir={t >= f ? 'right' : 'left'}
                    data-self={self}
                    style={{ left: `${left}%`, width: self ? `${colW / 2}%` : `${width}%` } as CSSProperties}
                  >
                    <span className={s.msgLabel}>{m.label}</span>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      <div className={s.seqControls}>
        {playing ? (
          <>
            <div className={s.seqNote} aria-live="polite">
              <b>
                Paso {step + 1}/{block.messages.length}:
              </b>{' '}
              {current?.label}
              {current?.note && (
                <>
                  {' — '}
                  <RichText text={current.note} />
                </>
              )}
            </div>
            <div className={s.btnRow}>
              <Button size="sm" variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
                ← Anterior
              </Button>
              <Button size="sm" onClick={() => setStep(step + 1)}>
                {step === block.messages.length - 1 ? 'Ver completo' : 'Siguiente →'}
              </Button>
            </div>
          </>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setStep(0)}>
            ▶ Recorrer paso a paso
          </Button>
        )}
      </div>
      {!playing && block.messages.some((m) => m.note) && (
        <ol className={s.seqNotes}>
          {block.messages.map((m, i) =>
            m.note ? (
              <li key={i} value={i + 1}>
                <RichText text={m.note} />
              </li>
            ) : null,
          )}
        </ol>
      )}
    </figure>
  )
}

// ─── Gantt ─────────────────────────────────────────────────────────────

export function Gantt({ block }: { block: GanttBlock }) {
  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.caption}>{block.title}</figcaption>}
      <div className={s.gantt} style={{ '--gantt-end': block.end } as CSSProperties} role="img" aria-label={block.title ?? 'Traza temporal de planificación'}>
        <div className={s.ganttAxis} style={{ gridTemplateColumns: `88px repeat(${block.end + 1}, 1fr)` }} aria-hidden>
          <span />
          {Array.from({ length: block.end + 1 }, (_, i) => <span key={i}>{i}</span>)}
        </div>
        {block.lanes.map((lane) => (
          <div className={s.ganttLane} key={lane.label}>
            <strong>{lane.label}</strong>
            <div className={s.ganttTrack}>
              {lane.intervals.map((interval, i) => (
                <span
                  className={s.ganttInterval}
                  key={`${interval.start}-${interval.end}-${i}`}
                  style={{ left: `${(interval.start / block.end) * 100}%`, width: `${((interval.end - interval.start) / block.end) * 100}%`, ...semVars(interval.semantic ?? 'activity') }}
                  title={`${interval.label}: ${interval.start}–${interval.end}`}
                >
                  {interval.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      {block.source && <div className={s.ganttSource}>Fuente: {block.source.label} — {block.source.anchor}</div>}
    </figure>
  )
}

// ─── Flujo / capas ──────────────────────────────────────────────────────

export function Flow({ block }: { block: FlowBlock }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [step, setStep] = useState<number | null>(null)
  const sim = block.simulation
  const activeId = step !== null && sim ? sim.steps[step].nodeId : selected
  const node = block.nodes.find((n) => n.id === activeId)
  const horizontal = block.direction === 'horizontal'

  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.caption}>{block.title}</figcaption>}
      <div className={s.flowBody} data-horizontal={horizontal}>
        <ol className={s.flowNodes} data-horizontal={horizontal}>
          {block.nodes.map((n, i) => (
            <li key={n.id} className={s.flowItem} data-horizontal={horizontal}>
              <button
                type="button"
                className={s.flowNode}
                style={semVars(n.semantic ?? 'theory')}
                data-active={activeId === n.id}
                data-dim={activeId !== null && activeId !== n.id}
                aria-pressed={activeId === n.id}
                onClick={() => {
                  setStep(null)
                  setSelected(selected === n.id ? null : n.id)
                }}
              >
                <span className={s.flowLabel}>{n.label}</span>
                {n.sub && <span className={s.flowSub}>{n.sub}</span>}
              </button>
              {i < block.nodes.length - 1 && (
                <span className={s.flowEdge} aria-hidden data-horizontal={horizontal}>
                  <span>{horizontal ? '→' : '↓'}</span>
                  {block.edges?.[i] && <em>{block.edges[i]}</em>}
                </span>
              )}
            </li>
          ))}
        </ol>
        <div className={s.flowPanel} aria-live="polite">
          {step !== null && sim ? (
            <>
              <span className={s.stepBadge}>
                Paso {step + 1} de {sim.steps.length}
              </span>
              <h4>{node?.label}</h4>
              <p>
                <RichText text={sim.steps[step].text} />
              </p>
              <div className={s.btnRow}>
                <Button size="sm" variant="secondary" onClick={() => setStep(step - 1)} disabled={step === 0}>
                  ← Anterior
                </Button>
                {step < sim.steps.length - 1 ? (
                  <Button size="sm" onClick={() => setStep(step + 1)}>
                    Siguiente →
                  </Button>
                ) : (
                  <Button size="sm" variant="success" onClick={() => setStep(null)}>
                    ✓ Terminar
                  </Button>
                )}
              </div>
            </>
          ) : node ? (
            <>
              <h4>{node.label}</h4>
              <p>
                <RichText text={node.detail} />
              </p>
            </>
          ) : (
            <div className={s.flowEmpty}>
              <p className={s.muted}>Tocá cada componente para ver su responsabilidad.</p>
              {sim && <Button onClick={() => setStep(0)}>▶ {sim.label}</Button>}
            </div>
          )}
        </div>
      </div>
    </figure>
  )
}

// ─── Ciclo ──────────────────────────────────────────────────────────────

/** Proceso circular: nodos en ronda, el último vuelve al primero. Click → detalle; "Recorrer" avanza paso a paso. */
export function Cycle({ block }: { block: CycleBlock }) {
  const [sel, setSel] = useState<number | null>(null)
  const n = block.nodes.length
  const W = 640
  const H = 460
  const cx = W / 2
  const cy = H / 2
  const R = 170
  const NW = 150
  const NH = 50
  const pts = block.nodes.map((_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }
  })
  const arc = (i: number) => {
    const a1 = -Math.PI / 2 + (2 * Math.PI * i) / n + 0.32
    const a2 = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / n - 0.32
    const r = R
    return `M ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}`
  }
  const cur = sel !== null ? block.nodes[sel] : undefined
  return (
    <figure className={s.figure}>
      {block.title && <figcaption className={s.caption}>{block.title}</figcaption>}
      <div className={s.mapScroll}>
        <svg className={s.mapSvg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={block.title ?? 'Ciclo'}>
          <defs>
            <marker id="cyc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--relation-c)" />
            </marker>
          </defs>
          {block.nodes.map((_, i) => (
            <path
              key={`a${i}`}
              d={arc(i)}
              fill="none"
              stroke={i === n - 1 ? 'var(--relation-c)' : 'var(--line-strong)'}
              strokeWidth={i === n - 1 ? 2.6 : 1.8}
              strokeDasharray={i === n - 1 ? '6 4' : undefined}
              markerEnd="url(#cyc-arrow)"
            />
          ))}
          <circle cx={cx} cy={cy} r={62} fill="var(--relation-bg)" stroke="var(--relation-c)" />
          <foreignObject x={cx - 58} y={cy - 40} width={116} height={80}>
            <div className={s.cycleCenter}>{block.center}</div>
          </foreignObject>
          {block.nodes.map((node, i) => (
            <g
              key={i}
              role="button"
              tabIndex={0}
              className={s.cycleNode}
              data-active={sel === i}
              style={semVars(node.semantic ?? 'concept')}
              onClick={() => setSel(sel === i ? null : i)}
              onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && setSel(sel === i ? null : i)}
            >
              <rect x={pts[i].x - NW / 2} y={pts[i].y - NH / 2} width={NW} height={NH} rx={12} />
              <foreignObject x={pts[i].x - NW / 2} y={pts[i].y - NH / 2} width={NW} height={NH}>
                <div className={s.cycleLabel}>
                  <b>{i + 1}.</b> {node.label}
                </div>
              </foreignObject>
            </g>
          ))}
        </svg>
      </div>
      <div className={s.btnRow}>
        <Button size="sm" variant="secondary" onClick={() => setSel(sel === null ? 0 : (sel + 1) % n)}>
          {sel === null ? '▶ Recorrer el ciclo' : sel === n - 1 ? '↻ Volver al paso 1' : 'Siguiente paso →'}
        </Button>
      </div>
      <div className={s.cycleDetail} aria-live="polite">
        {cur ? (
          <>
            <b>
              {sel! + 1}. {cur.label}
            </b>
            <p>
              <RichText text={cur.detail} />
            </p>
            {sel === n - 1 && block.loop && (
              <p className={s.cycleLoop}>
                ↻ <RichText text={block.loop} />
              </p>
            )}
          </>
        ) : (
          <p className={s.muted}>Tocá un paso (o “Recorrer el ciclo”) para ver qué pasa en cada uno.</p>
        )}
      </div>
      {block.caption && <p className={s.muted}>{block.caption}</p>}
    </figure>
  )
}
