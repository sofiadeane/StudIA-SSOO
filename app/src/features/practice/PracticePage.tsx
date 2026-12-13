/**
 * Práctica y repaso: revisar errores, practicar un concepto débil o una
 * tanda mezclada de recuperación activa (prioriza lo no practicado y lo flojo
 * de módulos ya vistos, y no repite lo que ya demostraste).
 */
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { allExercises, exerciseHome, getConcept, modules } from '../../course'
import type { Exercise as Ex, ExerciseMode } from '../../course/model'
import { useLearning } from '../../learning/LearningContext'
import { Button, Callout, EmptyState, PageHeader, Pill } from '../../ui/primitives'
import { Exercise, MODE_LABEL, shuffle } from './Exercise'
import s from './page.module.css'

type Tab = 'mezcla' | 'errores' | 'concepto' | 'escritas' | 'flashcards'

export default function PracticePage() {
  const [params, setParams] = useSearchParams()
  const conceptId = params.get('concepto')
  const [tab, setTab] = useState<Tab>(conceptId ? 'concepto' : 'mezcla')
  const [moduleId, setModuleId] = useState<string>('')
  const [mode, setMode] = useState<ExerciseMode | ''>('')
  const [seed, setSeed] = useState(() => String(Date.now()))
  const { state } = useLearning()

  const pool = useMemo(
    () =>
      allExercises().filter((e) => {
        const home = exerciseHome(e.id)
        if (moduleId && home?.module?.id !== moduleId) return false
        if (mode && e.mode !== mode) return false
        return true
      }),
    [moduleId, mode],
  )

  // La lista se congela al armar la tanda (no salta mientras respondés).
  const list: Ex[] = useMemo(() => {
    if (tab === 'errores')
      return pool
        .filter((e) => state.exercises[e.id] && state.exercises[e.id].lastScore < 0.75)
        .sort((a, b) => state.exercises[a.id].lastScore - state.exercises[b.id].lastScore)
        .slice(0, 20)
    if (tab === 'concepto') return conceptId ? pool.filter((e) => e.conceptIds.includes(conceptId)) : []
    if (tab === 'escritas') return shuffle(pool.filter((e) => e.kind === 'written'), seed).slice(0, 6)
    if (tab === 'flashcards') {
      const w = (e: Ex) => (state.exercises[e.id] ? 1 - state.exercises[e.id].lastScore : 1.2)
      return shuffle(pool.filter((e) => e.kind === 'flashcard'), seed)
        .sort((a, b) => w(b) - w(a))
        .slice(0, 20)
    }
    // mezcla: módulos con alguna lección vista (o todo, si no hay ninguna)
    const seenModules = new Set(modules.filter((m) => m.lessons.some((l) => state.lessonsSeen[l.id])).map((m) => m.id))
    const candidates = pool.filter((e) => {
      const r = state.exercises[e.id]
      if (r && r.lastScore >= 0.9 && r.history.length >= 2) return false // ya demostrado: no obligar a repetir
      const home = exerciseHome(e.id)
      return seenModules.size === 0 || !home?.module || seenModules.has(home.module.id)
    })
    const weight = (e: Ex) => {
      const r = state.exercises[e.id]
      return r ? 1 - r.lastScore : 1.2
    }
    return shuffle(candidates, seed)
      .sort((a, b) => weight(b) - weight(a))
      .slice(0, 30)
      .sort(() => 0)
      .slice(0, 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, pool, conceptId, seed])

  const concept = conceptId ? getConcept(conceptId) : undefined

  return (
    <div className={s.page}>
      <PageHeader
        kicker="Práctica"
        title="Práctica y repaso"
        lead="Recuperación activa: respondé sin volver a la lección. Cada resultado alimenta tu dominio y la detección de dificultades."
      />
      <div className={s.tabs} role="tablist">
        {(
          [
            ['mezcla', 'Tanda mezclada'],
            ['errores', 'Revisar errores'],
            ['flashcards', 'Mazo de flashcards'],
            ['escritas', 'Solo a desarrollar'],
            ['concepto', 'Por concepto'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={s.tab} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className={s.filters}>
        <label>
          Módulo
          <select value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
            <option value="">Todos</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} · {m.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Modalidad
          <select value={mode} onChange={(e) => setMode(e.target.value as ExerciseMode | '')}>
            <option value="">Todas</option>
            {Object.entries(MODE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {(tab === 'mezcla' || tab === 'escritas') && (
          <Button variant="secondary" size="sm" onClick={() => setSeed(String(Date.now()))}>
            ↻ Nueva tanda
          </Button>
        )}
      </div>

      {tab === 'concepto' &&
        (concept ? (
          <Callout tone="prof" title={concept.name}>
            {concept.definition}{' '}
            <button type="button" className={s.linkBtn} onClick={() => setParams({})}>
              (cambiar)
            </button>
          </Callout>
        ) : (
          <ConceptPicker onPick={(id) => setParams({ concepto: id })} />
        ))}
      {tab === 'errores' && list.length > 0 && (
        <p className={s.muted}>Ejercicios cuyo último resultado fue menor a 75%, del más flojo al menos flojo.</p>
      )}

      {list.length === 0 && !(tab === 'concepto' && !concept) ? (
        <EmptyState title={tab === 'errores' ? 'No hay errores pendientes' : 'No hay ejercicios con estos filtros'}>
          <p className={s.muted}>{tab === 'errores' ? 'Cuando falles o veas una solución, el ejercicio aparece acá para revisarlo.' : 'Probá con otro módulo o modalidad.'}</p>
        </EmptyState>
      ) : (
        <div className={s.stack} key={`${tab}-${seed}-${conceptId}-${moduleId}-${mode}`}>
          {list.map((e, i) => (
            <div key={e.id}>
              <div className={s.from}>
                <Pill>{exerciseHome(e.id)?.module?.code ?? 'Simulacro'}</Pill>
              </div>
              <Exercise exercise={e} index={i + 1} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ConceptPicker({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className={s.picker}>
      {modules.map((m) => (
        <div key={m.id}>
          <b>
            {m.code} · {m.title}
          </b>
          <div className={s.chips}>
            {m.keyConcepts.map((c) => (
              <button key={c.id} type="button" className={s.chip} onClick={() => onPick(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
