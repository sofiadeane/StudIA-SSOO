# Diseño — Perfiles independientes y diagnóstico comparativo (G4)

Estado: implementado — pendiente de aceptación humana.

## Separación de datos

```text
shared course content
├── taxonomy, modules, exercises, sources, coverage
└── immutable from profile

student profile
├── studentId: sofia | agus
├── profile metadata
├── diagnostic results
├── competency states
├── learning state (lessons, exercises, plan, exams)
└── private recommendations
```

La clave conceptual pasa de `studia:curso:v2` a una familia namespaced, por ejemplo `studia:curso:v3:<studentId>`. La migración de la instalación actual debe decidirse antes de implementar; nunca se debe copiar silenciosamente el progreso de Sofía a Agus. Si una instalación se empaqueta para Agus, el contenido compartido se conserva y se excluyen todos los estados privados.

## Perfil

```text
StudentProfile {
  schemaVersion: 1
  studentId: 'sofia' | 'agus'
  displayName: string
  originInstitution: string | null
  baselineStatus: 'not_assessed' | 'assessed'
  diagnosticVersion: string | null
  privateStateKey: string
  sourceStatus: 'not_provided' | 'available'
  studyMode: 'review' | 'intensive'
  horizonDays: number
}
```

`studentId` no se deriva del nombre visible. El estado de aprendizaje actual se reutiliza por composición, no se duplica como contenido. El repositorio se crea con la clave del perfil y todos los hitos deben conservar ese scope.

## Crosswalk de Agus

Cada fila referencia un `topic_id` G3 y, cuando existan fuentes, evidencia de origen de Agus:

```text
CrosswalkEntry {
  topicId, sourceRefs[], coverage, depth, terminology,
  procedure, assessment, equivalenceStatus, notes
}
```

La plantilla actual de `knowledge-base/learning/faculty-crosswalk-template.json` queda como contrato de faltantes. Agus confirmó que no tiene fuentes personales: se conserva `sourceStatus=not_provided`, el crosswalk queda bloqueado y se usa el diagnóstico contra el currículum común.

## Diagnóstico

Se propone una batería corta de 6 operaciones, una por tipo, con dificultad progresiva y sin soluciones visibles:

1. Interpretación de concepto/relación.
2. Recuperación breve de terminología.
3. Completar o interpretar estructura/diagrama.
4. Procedimiento corto con supuestos explícitos.
5. Detección del primer error en una solución.
6. Transferencia acotada a un escenario nuevo.

Cada ítem apunta a `topic_id`, `competency_id`, `source_refs`, criterio de corrección y nivel de ayuda permitido. Se usan ejercicios existentes o nuevos solo después de revisión de contenido; no se genera una batería ficticia en esta fase.

## Flujo de persistencia

```mermaid
flowchart LR
  S[Selector studentId] --> P[Perfil local]
  P --> R[Repository scoped]
  R --> L[LearningState privado]
  C[Contenido común] --> D[Diagnóstico]
  L --> D
  D --> K[Competencias y recomendaciones privadas]
  A[Agus sources] -. opcional .-> W[Crosswalk]
```

El selector debe bloquear carga de otro scope en la misma sesión. Si existe servidor local, la API debe recibir/validar el scope; nunca se acepta un estado de estudiante sin `studentId` validado. No se diseña sincronización remota.

Agus usa `studyMode=intensive` y `horizonDays=9`. Esto configura el recorrido, no el dominio: el orden y la carga concreta se definirán en el plan de estudio posterior a partir del diagnóstico.

## Privacidad, errores y casos límite

- `studentId` desconocido: rechazar y volver al selector.
- Estado de otra versión: migrar solo con función explícita o iniciar vacío; no mezclar.
- `sources/personal/agus/` vacío: crosswalk bloqueado con faltantes.
- Diagnóstico abandonado: conservar borrador local sin marcar competencia independiente.
- Reset: afectar solo al perfil activo y dejar constancia local.
- Exportación: excluir `progress`, perfiles y eventos privados.

## Alternativas descartadas

- Un único estado con campos `sofia`/`agus`: facilita mezclas accidentales.
- Duplicar módulos por estudiante: rompe la fuente común.
- Inferir perfil por nombre de carpeta: no es una identidad estable.
- Habilitar crosswalk sin fuentes de Agus: produciría equivalencias inventadas.

## Gate

La aprobación explícita confirmó selector, servidor local scoped y batería diagnóstica. Se implementaron perfiles y persistencia; el crosswalk real y los ítems académicos finales quedan fuera de esta implementación.
