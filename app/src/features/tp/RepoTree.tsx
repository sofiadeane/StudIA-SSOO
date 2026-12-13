/** Árbol de carpetas colapsable con el rol de cada archivo. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { TpTreeNode } from '../../course/model'
import s from './tp.module.css'

const ROLE_EMOJI: Record<string, string> = {
  route: '🛣️',
  validation: '🧪',
  controller: '🛎️',
  service: '🧑‍🍳',
  repository: '📦',
  schema: '🍃',
  model: '🥚',
  middleware: '🔗',
  error: '🚨',
  config: '⚙️',
  container: '🔌',
  docs: '📄',
  test: '🧫',
}

function Node({ node, depth }: { node: TpTreeNode; depth: number }) {
  // Abrimos por defecto el camino hasta src/ del backend, que es lo que más se mira.
  const [open, setOpen] = useState(depth < 1 || 'packages/backend/src'.startsWith(node.path))
  if (node.kind === 'file')
    return (
      <li>
        <Link to={`/tp/archivo?path=${encodeURIComponent(node.path)}`} className={s.treeFile}>
          <span aria-hidden>{ROLE_EMOJI[node.role ?? ''] ?? '·'}</span> {node.name}
          {node.role && <span className={s.treeRole}>{node.role}</span>}
        </Link>
      </li>
    )
  return (
    <li>
      <button type="button" className={s.treeDir} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span aria-hidden>{open ? '📂' : '📁'}</span> {node.name}/
      </button>
      {open && (
        <ul className={s.treeList}>
          {node.children?.map((c) => (
            <Node key={c.path} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  )
}

export function RepoTree({ root }: { root: TpTreeNode }) {
  return (
    <ul className={s.tree}>
      {root.children?.map((c) => (
        <Node key={c.path} node={c} depth={0} />
      ))}
    </ul>
  )
}
