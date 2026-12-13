import { useState } from 'react'
import { saveActiveStudent, STUDENT_PROFILES, type StudentId } from '../../learning/profiles'
import { Button } from '../../ui/primitives'
import s from './profile.module.css'

export function ProfileSelector({ onSelect }: { onSelect: (studentId: StudentId) => void }) {
  const [selected, setSelected] = useState<StudentId | null>(null)
  const choose = (studentId: StudentId) => {
    setSelected(studentId)
  }
  return (
    <main className={s.page}>
      <div className={s.card}>
        <p className={s.kicker}>StudIA · Sistemas Operativos</p>
        <h1>¿Quién va a estudiar?</h1>
        <p className={s.lead}>El contenido es común, pero el diagnóstico, el plan y el progreso se guardan por separado.</p>
        <div className={s.options} role="group" aria-label="Elegir perfil">
          {(Object.keys(STUDENT_PROFILES) as StudentId[]).map((studentId) => {
            const profile = STUDENT_PROFILES[studentId]
            return (
              <button key={studentId} type="button" className={s.option} data-selected={selected === studentId} onClick={() => choose(studentId)}>
                <span className={s.avatar} aria-hidden>{profile.displayName[0]}</span>
                <span><b>{profile.displayName}</b><small>{studentId === 'sofia' ? 'Repaso y recuperación' : 'Alineación y diagnóstico'}</small></span>
              </button>
            )
          })}
        </div>
        <p className={s.note}>Agus no necesita fuentes personales para empezar: hará un diagnóstico contra el currículum común y tendrá un recorrido intensivo de 9 días.</p>
        <Button onClick={() => { if (selected) { saveActiveStudent(selected); onSelect(selected) } }} disabled={!selected}>Continuar</Button>
      </div>
    </main>
  )
}
