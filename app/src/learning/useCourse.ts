/** Hooks de conveniencia: progreso del curso derivado del estado + contenido. */
import { useMemo } from 'react'
import { allExercises, modules } from '../course'
import { courseProgress, moduleProgress } from './mastery'
import { useLearning } from './LearningContext'

const EXERCISES = allExercises()

export function useCourseProgress() {
  const { state } = useLearning()
  return useMemo(() => courseProgress(modules, state, EXERCISES), [state])
}

export function useModuleProgress(id: string) {
  const { state } = useLearning()
  return useMemo(() => {
    const m = modules.find((x) => x.id === id)
    return m ? moduleProgress(m, state, EXERCISES) : undefined
  }, [state, id])
}

export { EXERCISES }
