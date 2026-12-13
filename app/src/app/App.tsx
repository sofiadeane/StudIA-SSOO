import { lazy, useMemo, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { LearningProvider, ServerLearningRepository } from '../learning/LearningContext'
import { ButtonLink, EmptyState } from '../ui/primitives'
import { HomePage } from '../features/course/HomePage'
import { Layout } from './Layout'
import { ProfileSelector } from '../features/profile/ProfileSelector'
import { ProfileSessionContext, readActiveStudent, STUDENT_PROFILES, type StudentId } from '../learning/profiles'

// Code splitting por ruta.
const ModulePage = lazy(() => import('../features/course/ModulePage'))
const LessonPage = lazy(() => import('../features/course/LessonPage'))
const DiagnosticPage = lazy(() => import('../features/course/DiagnosticPage'))
const PracticePage = lazy(() => import('../features/practice/PracticePage'))
const PlanPage = lazy(() => import('../features/plan/PlanPage'))
const ProgressPage = lazy(() => import('../features/progress/ProgressPage'))
const ExamsPage = lazy(() => import('../features/exam/ExamPages').then((m) => ({ default: m.ExamsPage })))
const ExamPage = lazy(() => import('../features/exam/ExamPages').then((m) => ({ default: m.ExamPage })))
const GlossaryPage = lazy(() => import('../features/reference/ReferencePages').then((m) => ({ default: m.GlossaryPage })))
const CoveragePage = lazy(() => import('../features/reference/ReferencePages').then((m) => ({ default: m.CoveragePage })))
const TpPage = lazy(() => import('../features/tp/TpPage'))
const TourPage = lazy(() => import('../features/tp/TourPage'))
const FilePage = lazy(() => import('../features/tp/FilePage'))

function NotFound() {
  return (
    <EmptyState title="Acá no hay nada">
      <ButtonLink to="/">Volver al recorrido</ButtonLink>
    </EmptyState>
  )
}

export function App() {
  const [studentId, setStudentId] = useState<StudentId | null>(() => readActiveStudent())
  // Progreso persistido en el servidor local (server/progressApi.mjs), con copia namespaced por perfil.
  const repo = useMemo(() => (studentId ? new ServerLearningRepository('./api', studentId) : null), [studentId])
  if (!studentId || !repo) return <ProfileSelector onSelect={setStudentId} />
  return (
    <ProfileSessionContext.Provider value={{ studentId, profile: STUDENT_PROFILES[studentId], changeProfile: () => setStudentId(null) }}>
      <LearningProvider key={studentId} repo={repo}>
        <HashRouter>
          <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="modulo/:moduleId" element={<ModulePage />} />
            <Route path="modulo/:moduleId/diagnostico" element={<DiagnosticPage />} />
            <Route path="modulo/:moduleId/:lessonId" element={<LessonPage />} />
            <Route path="practica" element={<PracticePage />} />
            <Route path="plan" element={<PlanPage />} />
            <Route path="simulacros" element={<ExamsPage />} />
            <Route path="simulacros/:examId" element={<ExamPage />} />
            <Route path="progreso" element={<ProgressPage />} />
            <Route path="glosario" element={<GlossaryPage />} />
            <Route path="cobertura" element={<CoveragePage />} />
            <Route path="tp" element={<TpPage />} />
            <Route path="tp/recorrido/:tourId" element={<TourPage />} />
            <Route path="tp/archivo" element={<FilePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          </Routes>
        </HashRouter>
      </LearningProvider>
    </ProfileSessionContext.Provider>
  )
}
