import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tours } from '../../course'
import { findFile, shortPath, useTpSnapshot } from '../../course/tpSnapshot'
import { CodeBlock } from '../../ui/CodeBlock'
import { ButtonLink, Callout, EmptyState } from '../../ui/primitives'
import s from './tp.module.css'

const LANG: Record<string, string> = { js: 'js', mjs: 'js', json: 'json', md: 'text', puml: 'text', sh: 'bash' }

export default function FilePage() {
  const [params] = useSearchParams()
  const path = params.get('path') ?? ''
  const line = Number(params.get('line') ?? 0)
  const snap = useTpSnapshot()

  // Llevar la línea pedida a la vista una vez que el código está renderizado.
  useEffect(() => {
    if (snap.status !== 'ready' || !line) return
    const el = document.querySelector<HTMLElement>(`[data-line="${line}"]`)
    el?.scrollIntoView({ block: 'center' })
  }, [snap.status, line, path])

  if (snap.status === 'loading') return <p aria-busy="true">Cargando…</p>
  if (snap.status === 'error') return <Callout tone="warning">{snap.error.message}</Callout>

  const file = findFile(snap.snapshot, path)
  if (!file)
    return (
      <EmptyState title="Ese archivo no está en el snapshot">
        <code>{path}</code>
        <ButtonLink to="/tp">Volver al TP</ButtonLink>
      </EmptyState>
    )

  const ext = file.path.split('.').pop() ?? 'js'
  const inTours = tours.flatMap((t) => t.steps.map((st, i) => ({ t, st, i })).filter(({ st }) => st.ref.file === file.path))

  return (
    <div>
      <p className={s.crumbs}>
        <Link to="/tp">Entender el TP</Link> / {shortPath(file.path)}
      </p>
      <h1 className={s.fileTitle}>{file.path.split('/').pop()}</h1>
      <p className={s.lead}>
        <code>{file.path}</code> · {file.lines} líneas
      </p>

      {inTours.length > 0 && (
        <div className={s.inTours}>
          <strong>🧭 Este archivo aparece en:</strong>
          {inTours.map(({ t, st, i }) => (
            <Link key={`${t.id}-${i}`} to={`/tp/recorrido/${t.id}?paso=${i + 1}`} className={s.filePill}>
              {t.emoji} {t.title} · paso {i + 1}: {st.title}
            </Link>
          ))}
        </div>
      )}

      <CodeBlock code={file.content} lang={LANG[ext] ?? 'js'} title={shortPath(file.path)} highlight={line ? [line, line] : undefined} />
    </div>
  )
}
