/**
 * Mini-formato inline para el contenido: `código`, **negrita** y *cursiva*.
 * Deliberadamente no es Markdown completo: el contenido usa bloques
 * estructurados, y esto solo cubre el énfasis dentro de un párrafo.
 */
import { Fragment, type ReactNode } from 'react'

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|(?<![*\w])\*[^*\s][^*]*?\*(?![*\w]))/g

export function RichText({ text }: { text: string }): ReactNode {
  const parts = text.split(TOKEN)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}
