import { describe, expect, it } from 'vitest'
import { clearActiveStudent, readActiveStudent, saveActiveStudent, STUDENT_PROFILES } from './profiles'

describe('perfiles locales', () => {
  it('persiste solo IDs válidos y conserva configuración de Agus', () => {
    const storage = new Map<string, string>()
    const fake = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) } as unknown as Storage
    expect(readActiveStudent(fake)).toBeNull()
    saveActiveStudent('agus', fake)
    expect(readActiveStudent(fake)).toBe('agus')
    expect(STUDENT_PROFILES.agus.sourceStatus).toBe('not_provided')
    expect(STUDENT_PROFILES.agus.studyMode).toBe('intensive')
    expect(STUDENT_PROFILES.agus.horizonDays).toBe(9)
    clearActiveStudent(fake)
    expect(readActiveStudent(fake)).toBeNull()
  })
})
