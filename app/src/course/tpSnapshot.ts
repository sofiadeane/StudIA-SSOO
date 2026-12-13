/**
 * Acceso al snapshot del TP. Se carga bajo demanda (import dinámico)
 * para no inflar el bundle inicial con ~160 KB de código.
 */
import { useEffect, useState } from 'react'
import type { TpFile, TpRef, TpTreeNode } from './model'

export interface TpSnapshot {
  generatedAt: string
  commit: string
  tree: TpTreeNode
  files: TpFile[]
}

let cache: Promise<TpSnapshot> | null = null

export function loadTpSnapshot(): Promise<TpSnapshot> {
  cache ??= import('./generated/tp-snapshot.json').then((m) => m.default as unknown as TpSnapshot)
  return cache
}

type State = { status: 'loading' } | { status: 'error'; error: Error } | { status: 'ready'; snapshot: TpSnapshot }

export function useTpSnapshot(): State {
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    let alive = true
    loadTpSnapshot()
      .then((snapshot) => alive && setState({ status: 'ready', snapshot }))
      .catch((error: Error) => alive && setState({ status: 'error', error }))
    return () => {
      alive = false
    }
  }, [])
  return state
}

export function findFile(snapshot: TpSnapshot, path: string): TpFile | undefined {
  return snapshot.files.find((f) => f.path === path)
}

/** Recorta el archivo al rango del ref (con contexto opcional alrededor). */
export function sliceRef(file: TpFile, ref: TpRef, context = 0): { code: string; start: number; end: number } {
  const lines = file.content.split('\n')
  const [a, b] = ref.lines ?? [1, lines.length]
  const start = Math.max(1, a - context)
  const end = Math.min(lines.length, b + context)
  return { code: lines.slice(start - 1, end).join('\n'), start, end }
}

export const shortPath = (p: string) => p.replace(/^packages\/backend\//, '')
