import { useEffect, useRef } from 'react'
import type { ModuleProgress } from '../learning/mastery'
import { playSound } from './sounds'

/**
 * Suena "Finish Module" (una de las versiones, al azar) cuando un módulo pasa
 * a estar 100% completo: por terminar su última lección o por marcarlo a mano.
 * No suena por los módulos que ya estaban completos al abrir la app.
 */
export function useModuleFinishSound(modules: ModuleProgress[], ready: boolean) {
  const known = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!ready) return
    const complete = new Set(modules.filter((m) => m.completion >= 1).map((m) => m.module.id))
    const prev = known.current
    known.current = complete
    if (!prev) return
    if ([...complete].some((id) => !prev.has(id))) playSound('finish')
  }, [modules, ready])
}
