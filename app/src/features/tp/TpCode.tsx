/**
 * Muestra un fragmento REAL del TP a partir de un TpRef.
 * Si el archivo o las líneas no existen en el snapshot, lo dice
 * explícitamente en vez de mostrar algo inventado.
 */
import { Link } from 'react-router-dom'
import type { TpRef } from '../../course/model'
import { findFile, shortPath, sliceRef, useTpSnapshot } from '../../course/tpSnapshot'
import { CodeBlock } from '../../ui/CodeBlock'
import { Callout } from '../../ui/primitives'

interface Props {
  tpRef: TpRef
  /** Líneas extra de contexto arriba y abajo del rango. */
  context?: number
  maxHeight?: number
  showOpen?: boolean
}

export function TpCode({ tpRef, context = 0, maxHeight = 460, showOpen = true }: Props) {
  const snap = useTpSnapshot()

  if (snap.status === 'loading') return <div style={{ height: 120 }} aria-busy="true" />
  if (snap.status === 'error') return <Callout tone="warning">No se pudo cargar el snapshot del TP: {snap.error.message}</Callout>

  const file = findFile(snap.snapshot, tpRef.file)
  if (!file)
    return (
      <Callout tone="verify" title="Archivo no encontrado en el snapshot">
        <code>{tpRef.file}</code> no está en el snapshot actual. Corré <code>npm run sync-tp</code> o revisá la referencia.
      </Callout>
    )

  const { code, start, end } = sliceRef(file, tpRef, context)
  const range = tpRef.lines ? `:${tpRef.lines[0]}-${tpRef.lines[1]}` : ''
  const title = `${shortPath(file.path)}${range}`

  return (
    <div>
      <CodeBlock
        code={code}
        lang="js"
        title={title}
        startLine={start}
        highlight={context > 0 ? tpRef.lines : undefined}
        maxHeight={maxHeight}
        caption={tpRef.symbol ? `🔎 Mirá: ${tpRef.symbol}` : undefined}
      />
      {showOpen && (
        <p style={{ marginTop: 6, fontSize: 'var(--fs-xs)' }}>
          <Link to={`/tp/archivo?path=${encodeURIComponent(file.path)}&line=${tpRef.lines?.[0] ?? 1}`}>
            Abrir el archivo completo ({file.lines} líneas, se ven {start}–{end}) →
          </Link>
        </p>
      )}
    </div>
  )
}
