/**
 * Bloque de código con resaltado, números de línea opcionales,
 * líneas destacadas y botón de copiar.
 */
import { Highlight, themes, type Language } from 'prism-react-renderer'
import { useState } from 'react'
import s from './CodeBlock.module.css'

interface Props {
  code: string
  lang?: string
  title?: string
  caption?: string
  /** Número de la primera línea (para mostrar las líneas reales del archivo). */
  startLine?: number
  /** Líneas a resaltar, con la numeración real (startLine-based). */
  highlight?: [number, number]
  showLines?: boolean
  maxHeight?: number
  /** Rangos (numeración visible) que se resaltan al pasar por una nota. */
  marks?: [number, number][]
}

const LANG: Record<string, Language> = {
  js: 'javascript',
  ts: 'typescript',
  jsx: 'jsx',
  json: 'json',
  bash: 'bash',
  http: 'markup',
  text: 'markup',
  yaml: 'yaml',
  docker: 'bash',
  html: 'markup',
  css: 'css',
}

export function CodeBlock({ code, lang = 'js', title, caption, startLine = 1, highlight, showLines = true, maxHeight, marks }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      // Sin permisos de clipboard: el usuario puede seleccionar a mano.
    }
  }

  return (
    <figure className={s.wrap}>
      <div className={s.head}>
        <span className={s.dots} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className={s.title}>{title ?? lang}</span>
        <button type="button" className={s.copy} onClick={copy} aria-live="polite">
          {copied ? '¡Copiado! ✓' : 'Copiar'}
        </button>
      </div>
      <Highlight code={code.replace(/\n$/, '')} language={LANG[lang] ?? 'javascript'} theme={themes.nightOwl}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className={s.pre} style={maxHeight ? { maxHeight } : undefined} tabIndex={0}>
            {tokens.map((line, i) => {
              const n = startLine + i
              const hot = (highlight && n >= highlight[0] && n <= highlight[1]) || marks?.some(([a, b]) => n >= a && n <= b)
              const { key: _k, ...lineProps } = getLineProps({ line })
              return (
                <div key={i} {...lineProps} data-line={n} className={`${s.line} ${hot ? s.hot : ''}`}>
                  {showLines && <span className={s.ln}>{n}</span>}
                  <span>
                    {line.map((token, j) => {
                      const { key: _t, ...tp } = getTokenProps({ token })
                      return <span key={j} {...tp} />
                    })}
                  </span>
                </div>
              )
            })}
          </pre>
        )}
      </Highlight>
      {caption && <figcaption className={s.caption}>{caption}</figcaption>}
    </figure>
  )
}
