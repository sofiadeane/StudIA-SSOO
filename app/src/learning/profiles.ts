import { createContext, useContext } from 'react'

export type StudentId = 'sofia' | 'agus'

export interface StudentProfile {
  schemaVersion: 1
  studentId: StudentId
  displayName: string
  originInstitution: string | null
  baselineStatus: 'not_assessed' | 'assessed'
  diagnosticVersion: string | null
  privateStateKey: string
  sourceStatus: 'not_provided' | 'available'
  studyMode: 'review' | 'intensive'
  horizonDays: number
}

export const STUDENT_PROFILES: Record<StudentId, StudentProfile> = {
  sofia: {
    schemaVersion: 1,
    studentId: 'sofia',
    displayName: 'Sofía',
    originInstitution: 'Facultad objetivo',
    baselineStatus: 'not_assessed',
    diagnosticVersion: null,
    privateStateKey: 'studia:curso:v3:sofia',
    sourceStatus: 'available',
    studyMode: 'review',
    horizonDays: 10,
  },
  agus: {
    schemaVersion: 1,
    studentId: 'agus',
    displayName: 'Agus',
    originInstitution: 'Otra facultad',
    baselineStatus: 'not_assessed',
    diagnosticVersion: null,
    privateStateKey: 'studia:curso:v3:agus',
    sourceStatus: 'not_provided',
    studyMode: 'intensive',
    horizonDays: 9,
  },
}

export const ACTIVE_STUDENT_KEY = 'studia:student:active:v1'

export function isStudentId(value: unknown): value is StudentId {
  return value === 'sofia' || value === 'agus'
}

export function readActiveStudent(storage?: Storage): StudentId | null {
  try {
    const value = (storage ?? window.localStorage).getItem(ACTIVE_STUDENT_KEY)
    return isStudentId(value) ? value : null
  } catch {
    return null
  }
}

export function saveActiveStudent(studentId: StudentId, storage?: Storage): void {
  try {
    ;(storage ?? window.localStorage).setItem(ACTIVE_STUDENT_KEY, studentId)
  } catch {
    // Sin storage, el selector sigue funcionando durante esta sesión.
  }
}

export function clearActiveStudent(storage?: Storage): void {
  try { (storage ?? window.localStorage).removeItem(ACTIVE_STUDENT_KEY) } catch { /* sesión actual continúa */ }
}

export interface ProfileSession {
  studentId: StudentId
  profile: StudentProfile
  changeProfile: () => void
}

export const ProfileSessionContext = createContext<ProfileSession | null>(null)

export function useProfileSession(): ProfileSession {
  const value = useContext(ProfileSessionContext)
  if (!value) throw new Error('useProfileSession debe usarse dentro de ProfileSessionContext')
  return value
}
