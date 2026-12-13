/**
 * Renderiza los bloques de una lección. Un componente chico por tipo;
 * este archivo solo hace el despacho y pone la etiqueta de etapa (A–J).
 */
import { lazy, Suspense, useState } from 'react'
import { getExercise } from '../../course'
import { preferences } from '../../course/preferences'
import type { Block, CodeBlock as CodeData, Stage } from '../../course/model'
import { CodeBlock } from '../../ui/CodeBlock'
import { Callout, SemLabel, SourceLine, semVars, type SEM } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { ConceptMap, Cycle, Flow, Gantt, Sequence } from '../diagrams/Diagrams'
import { ConceptIllustration } from '../diagrams/Illustrations'
import { Exercise } from '../practice/Exercise'
import { TpCode } from '../tp/TpCode'
import s from './lesson.module.css'

// Sandpack pesa: se baja solo cuando una lección tiene un playground
const Playground = lazy(() => import('./Playground'))

export const STAGE: Record<Stage, { label: string; sem: keyof typeof SEM }> = {
  intuicion: { label: 'Intuición: el problema', sem: 'relation' },
  mapa: { label: 'Mapa visual', sem: 'relation' },
  teoria: { label: 'Desarrollo teórico', sem: 'theory' },
  ejemplo: { label: 'Ejemplo práctico', sem: 'concept' },
  codigo: { label: 'Conexión con el código', sem: 'code' },
  actividad: { label: 'Actividad', sem: 'activity' },
  ejercicio: { label: 'Ejercicio independiente', sem: 'activity' },
  caso: { label: 'Aplicación a un caso', sem: 'activity' },
  sintesis: { label: 'Síntesis', sem: 'concept' },
  autoevaluacion: { label: 'Autoevaluación', sem: 'mastery' },
}

function BlockView({ block, exNum }: { block: Block; exNum: (id: string) => number }) {
  switch (block.type) {
    case 'intuition':
      return (
        <section className={s.intuition}>
          <h2 className={s.problem}>
            <RichText text={block.problem} />
          </h2>
          {block.paragraphs.map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
          {block.source && <SourceLine source={block.source} />}
        </section>
      )
    case 'text':
      return (
        <section className={s.prose}>
          {block.title && <h3>{block.title}</h3>}
          {block.paragraphs.map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
          {block.source && <SourceLine source={block.source} />}
        </section>
      )
    case 'definition':
      return (
        <section className={s.definition}>
          <SemLabel sem="theory">Concepto</SemLabel>
          <h3 className={s.term}>{block.term}</h3>
          {block.plain && (
            <p className={s.plainLead}>
              <RichText text={block.plain} />
            </p>
          )}
          {(preferences.formalDefinitions !== 'sin' || !block.plain) && (
            <details className={s.formal} open={preferences.formalDefinitions === 'visible' || !block.plain}>
              <summary>📘 Definición formal</summary>
              <p className={s.defText}>
                <RichText text={block.definition} />
              </p>
            </details>
          )}
          {block.confidence && block.confidence !== 'confirmado' && <span className={s.conf}>Respaldo: {block.confidence}</span>}
          {block.source && <SourceLine source={block.source} />}
        </section>
      )
    case 'review':
      return (
        <section className={s.review}>
          <SemLabel sem="concept">{block.title ?? 'Mini-repaso: lo que tenés que tener claro antes de arrancar'}</SemLabel>
          <ol className={s.reviewList}>
            {block.items.map((it, i) => (
              <li key={i} className={s.reviewItem}>
                <strong className={s.reviewTerm}>
                  <RichText text={it.term} />
                </strong>
                <p>
                  <RichText text={it.idea} />
                </p>
                {it.example && (
                  <p className={s.reviewEx}>
                    <b>Ej.:</b> <RichText text={it.example} />
                  </p>
                )}
                {preferences.formalDefinitions !== 'sin' && (
                <details className={s.formal} open={preferences.formalDefinitions === 'visible'}>
                  <summary>📘 Definición formal</summary>
                  <p className={s.defText}>
                    <RichText text={it.formal} />
                  </p>
                </details>
                )}
              </li>
            ))}
          </ol>
        </section>
      )
    case 'cycle':
      return <Cycle block={block} />
    case 'terms':
      return (
        <section className={s.terms}>
          <SemLabel sem="concept">{block.title ?? 'Traducilo al lenguaje del parcial'}</SemLabel>
          <div className={s.termsTable} role="table">
            <div className={s.termsHead} role="row">
              <span role="columnheader">Si pensás…</span>
              <span role="columnheader">En el parcial escribí…</span>
            </div>
            {block.items.map((it, i) => (
              <div key={i} className={s.termsRow} role="row">
                <span role="cell" className={s.informal}>
                  “<RichText text={it.informal} />”
                </span>
                <span role="cell">
                  <b>
                    <RichText text={it.technical} />
                  </b>
                  {it.note && (
                    <small>
                      <RichText text={it.note} />
                    </small>
                  )}
                </span>
              </div>
            ))}
          </div>
        </section>
      )
    case 'analogy':
      return (
        <section className={s.analogy}>
          <SemLabel sem="relation">{block.title ?? 'Analogía'}</SemLabel>
          <p>
            <RichText text={block.body} />
          </p>
          <p className={s.limits}>
            <b>Dónde deja de valer:</b> <RichText text={block.limits} />
          </p>
        </section>
      )
    case 'points':
      return (
        <section>
          {block.title && <h3 className={s.blockTitle}>{block.title}</h3>}
          <div className={s.points} style={semVars(block.semantic ?? 'concept')}>
            {block.items.map((it) => (
              <div key={it.title} className={s.point}>
                <strong>
                  {it.icon && <span aria-hidden>{it.icon} </span>}
                  <RichText text={it.title} />
                </strong>
                <p>
                  <RichText text={it.body} />
                </p>
              </div>
            ))}
          </div>
        </section>
      )
    case 'table':
      return (
        <section>
          {block.title && <h3 className={s.blockTitle}>{block.title}</h3>}
          <div className={s.tableWrap} role="region" tabIndex={0} aria-label={block.title ?? 'Tabla comparativa'}>
            <table className={s.table}>
              <thead>
                <tr>
                  {block.columns.map((c) => (
                    <th key={c} scope="col">
                      <RichText text={c} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((cell, j) =>
                      j === 0 ? (
                        <th key={j} scope="row">
                          <RichText text={cell} />
                        </th>
                      ) : (
                        <td key={j}>
                          <RichText text={cell} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && <p className={s.tableCaption}>{block.caption}</p>}
        </section>
      )
    case 'steps':
      return (
        <section>
          {block.title && <h3 className={s.blockTitle}>{block.title}</h3>}
          <ol className={s.steps}>
            {block.steps.map((st, i) => (
              <li key={i}>
                <span className={s.stepNum}>{i + 1}</span>
                <div>
                  <strong>
                    <RichText text={st.title} />
                  </strong>
                  <p>
                    <RichText text={st.body} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )
    case 'flow':
      return <Flow block={block} />
    case 'sequence':
      return <Sequence block={block} />
    case 'gantt':
      return <Gantt block={block} />
    case 'map':
      return <ConceptMap block={block} />
    case 'illustration':
      return <ConceptIllustration block={block} />
    case 'code':
      return <AnnotatedCode block={block} />
    case 'tp':
      return (
        <section className={s.tp}>
          <SemLabel sem="code">{block.title ?? 'En la práctica'}</SemLabel>
          <p>
            <RichText text={block.intro} />
          </p>
          <TpCode tpRef={block.ref} />
          <ul className={s.tpList}>
            {block.explanation.map((e, i) => (
              <li key={i}>
                <RichText text={e} />
              </li>
            ))}
          </ul>
          {block.why && (
            <p className={s.why}>
              <b>¿Por qué está diseñado así?</b> <RichText text={block.why} />
            </p>
          )}
        </section>
      )
    case 'playground':
      return (
        <section className={s.playground}>
          <SemLabel sem="activity">{block.title ?? 'Playground: probalo vos'}</SemLabel>
          <ol className={s.tpList}>
            {block.task.map((t, i) => (
              <li key={i}>
                <RichText text={t} />
              </li>
            ))}
          </ol>
          <Suspense fallback={<p className={s.why}>Cargando el playground…</p>}>
            <Playground block={block} />
          </Suspense>
          {block.check && (
            <div className={s.why}>
              <b>Te salió si…</b>
              <ul className={s.tpList}>
                {block.check.map((c, i) => (
                  <li key={i}>
                    <RichText text={c} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className={s.playgroundNote}>Necesita internet: el código se compila en el navegador con Sandpack.</p>
        </section>
      )
    case 'callout':
      return (
        <Callout tone={block.tone} title={block.title} source={block.source}>
          <RichText text={block.body} />
        </Callout>
      )
    case 'exercise':
      return (
        <section className={s.exercises}>
          {block.title && <h3 className={s.blockTitle}>{block.title}</h3>}
          {block.ids.map((id) => {
            const ex = getExercise(id)
            return ex ? <Exercise key={id} exercise={ex} index={exNum(id)} /> : <MissingEx key={id} id={id} />
          })}
        </section>
      )
    case 'case':
      return (
        <section className={s.case}>
          <SemLabel sem="activity">{block.title ?? 'Caso'}</SemLabel>
          <div className={s.caseText}>
            {block.scenario.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
          {block.exerciseIds.map((id) => {
            const ex = getExercise(id)
            return ex ? <Exercise key={id} exercise={ex} index={exNum(id)} /> : <MissingEx key={id} id={id} />
          })}
        </section>
      )
    case 'summary':
      return (
        <section className={s.summary}>
          <SemLabel sem="concept">{block.title ?? 'Lo que tenés que poder recordar'}</SemLabel>
          <ul>
            {block.ideas.map((x, i) => (
              <li key={i}>
                <RichText text={x} />
              </li>
            ))}
          </ul>
          {block.relations && (
            <>
              <h4>Relaciones</h4>
              <ul className={s.relations}>
                {block.relations.map((x, i) => (
                  <li key={i}>
                    <RichText text={x} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )
  }
}

function MissingEx({ id }: { id: string }) {
  return <Callout tone="warning">Falta el ejercicio “{id}” en el contenido.</Callout>
}

function AnnotatedCode({ block }: { block: CodeData }) {
  const [active, setActive] = useState<number | null>(null)
  const marks = active !== null && block.notes ? [block.notes[active].lines] : undefined
  return (
    <section className={s.code}>
      <CodeBlock
        code={block.code}
        lang={block.lang}
        title={block.title ?? block.source?.label}
        caption={block.caption ?? (block.source ? `Fuente: ${block.source.label}${block.source.file ? ` · ${block.source.file}` : ''}` : undefined)}
        marks={marks as [number, number][] | undefined}
      />
      {block.notes && block.notes.length > 0 && (
        <ol className={s.notes}>
          {block.notes.map((n, i) => (
            <li key={i}>
              <button
                type="button"
                className={s.note}
                data-active={active === i}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(active === i ? null : i)}
              >
                <span className={s.noteLines}>
                  L{n.lines[0]}
                  {n.lines[1] !== n.lines[0] ? `–${n.lines[1]}` : ''}
                </span>
                <span>
                  <RichText text={n.text} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  let n = 0
  // Numeración calculada de antemano (pura): no depende de cuántas veces React renderice.
  const numbers = new Map<string, number>()
  for (const b of blocks) for (const id of b.type === 'exercise' ? b.ids : b.type === 'case' ? b.exerciseIds : []) if (!numbers.has(id)) numbers.set(id, ++n)
  const exNum = (id: string) => numbers.get(id) ?? 0
  let lastStage: Stage | undefined
  return (
    <div className={s.blocks}>
      {blocks.map((b, i) => {
        const showStage = b.stage && b.stage !== lastStage
        lastStage = b.stage ?? lastStage
        return (
          <div key={i} className={s.blockWrap}>
            {showStage && b.stage && (
              <div className={s.stage} style={semVars(STAGE[b.stage].sem)}>
                <span className={s.stageDot} aria-hidden />
                {STAGE[b.stage].label}
              </div>
            )}
            <BlockView block={b} exNum={exNum} />
          </div>
        )
      })}
    </div>
  )
}
