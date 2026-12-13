/**
 * Editor + vista previa en vivo con Sandpack (bloque `playground`).
 *
 * Se carga con React.lazy desde Blocks.tsx: Sandpack es pesado y solo hace
 * falta en las lecciones que tienen un playground.
 */
import {
  SandpackCodeEditor,
  SandpackConsole,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
  useSandpack,
  type SandpackTheme,
} from '@codesandbox/sandpack-react'
import type { PlaygroundBlock } from '../../course/model'
import s from './lesson.module.css'

// Mismos colores que los bloques de código (ui/CodeBlock): fondo azul noche y acentos de "implementación"
const TEMA: SandpackTheme = {
  colors: {
    surface1: '#011627',
    surface2: '#0b2238',
    surface3: '#12304d',
    clickable: '#8ba3bb',
    base: '#d6deeb',
    disabled: '#4c6a85',
    hover: '#ffffff',
    accent: '#2dd4bf',
    error: '#ff6b6b',
    errorSurface: '#3b1219',
  },
  syntax: {
    plain: '#d6deeb',
    comment: { color: '#7f9bb5', fontStyle: 'italic' },
    keyword: '#c792ea',
    tag: '#7fdbca',
    punctuation: '#c5d4e3',
    definition: '#82aaff',
    property: '#addb67',
    static: '#f78c6c',
    string: '#ecc48d',
  },
  font: {
    body: 'var(--font-body, system-ui, sans-serif)',
    mono: '"JetBrains Mono Variable", ui-monospace, Menlo, monospace',
    size: '13px',
    lineHeight: '1.6',
  },
}

export default function Playground({ block }: { block: PlaygroundBlock }) {
  return (
    <SandpackProvider
      template={block.template}
      files={block.files}
      theme={TEMA}
      customSetup={{ dependencies: block.dependencies }}
      options={{ activeFile: block.active, recompileMode: 'delayed', recompileDelay: 500 }}
    >
      <SandpackLayout>
        <SandpackCodeEditor showTabs showLineNumbers wrapContent style={{ minHeight: 360 }} />
        <SandpackPreview showOpenInCodeSandbox={false} style={{ minHeight: 360 }} />
      </SandpackLayout>
      <SandpackConsole style={{ height: 140 }} />
      <Reiniciar />
    </SandpackProvider>
  )
}

// Vuelve los archivos a como estaban: para animarse a romper cosas sin miedo
function Reiniciar() {
  const { sandpack } = useSandpack()
  return (
    <button type="button" className={s.playgroundReset} onClick={() => sandpack.resetAllFiles()}>
      Volver al código original
    </button>
  )
}
