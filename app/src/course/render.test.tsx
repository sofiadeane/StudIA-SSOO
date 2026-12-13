/**
 * Humo de renderizado: cada lección, cada vista previa de módulo y cada
 * simulacro se renderizan sin lanzar errores.
 */
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { exams, modules, tours } from '.'
import { plans } from './plan'
import { LearningProvider, MemoryLearningRepository } from '../learning/LearningContext'
import LessonPage from '../features/course/LessonPage'
import ModulePage from '../features/course/ModulePage'
import DiagnosticPage from '../features/course/DiagnosticPage'
import { ExamPage } from '../features/exam/ExamPages'
import PlanPage from '../features/plan/PlanPage'
import TourPage from '../features/tp/TourPage'
import { CoveragePage, GlossaryPage } from '../features/reference/ReferencePages'

afterEach(cleanup)

function renderAt(path: string, routePath: string, el: React.ReactNode) {
  return render(
    <LearningProvider repo={new MemoryLearningRepository()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={el} />
        </Routes>
      </MemoryRouter>
    </LearningProvider>,
  )
}

describe('renderizado', () => {
  for (const m of modules) {
    it(`módulo ${m.id}: vista previa y diagnóstico`, () => {
      const a = renderAt(`/modulo/${m.id}`, '/modulo/:moduleId', <ModulePage />)
      expect(a.container.textContent).toContain(m.title)
      cleanup()
      const b = renderAt(`/modulo/${m.id}/diagnostico`, '/modulo/:moduleId/diagnostico', <DiagnosticPage />)
      expect(b.container.querySelectorAll('article').length).toBe(m.diagnostic.length)
    })
    for (const l of m.lessons) {
      it(`lección ${l.id}`, () => {
        const r = renderAt(`/modulo/${m.id}/${l.id}`, '/modulo/:moduleId/:lessonId', <LessonPage />)
        expect(r.container.textContent).toContain(l.title)
      })
    }
  }
  for (const x of exams) {
    it(`simulacro ${x.id}`, () => {
      const r = renderAt(`/simulacros/${x.id}`, '/simulacros/:examId', <ExamPage />)
      expect(r.container.textContent).toContain(x.title)
    })
  }
  for (const t of tours) {
    it(`recorrido ${t.id}`, () => {
      const r = renderAt(`/tp/recorrido/${t.id}`, '/tp/recorrido/:tourId', <TourPage />)
      expect(r.container.textContent).toContain(t.title)
    })
  }
  it('plan, glosario y cobertura', () => {
    expect(renderAt('/plan', '/plan', <PlanPage />).container.textContent).toContain(plans[0].days[0].title)
    cleanup()
    expect(renderAt('/glosario', '/glosario', <GlossaryPage />).container.textContent).toContain('Glosario')
    cleanup()
    expect(renderAt('/cobertura', '/cobertura', <CoveragePage />).container.textContent).toContain('cobertura')
  })
})
