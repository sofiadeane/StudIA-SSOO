# Especificación — Perfiles independientes y diagnóstico comparativo (G4)

Estado: implementada y verificada — pendiente de aceptación humana.
Gate: G4. Este prompt solicita diseño; no implementa perfiles ni diagnósticos.

## Problema y objetivo

StudIA necesita un currículum común y dos recorridos privados: Sofía debe recuperar y detectar lagunas; Agus debe comparar su formación de otra facultad contra el objetivo sin asumir equivalencias ni nivel inicial.

## Alcance

- Perfil local versionado con `studentId`, procedencia, estado de diagnóstico y preferencias de recorrido.
- Persistencia separada por estudiante, sin mezclar progreso, intentos, pistas, planes ni historial.
- Currículum y fuentes académicas compartidos e inmutables desde la perspectiva del perfil.
- Diagnóstico inicial corto, variado, sin apuntes y sin desarrollo largo.
- Modelo de crosswalk para Agus con estados de equivalencia y evidencia.
- Recomendaciones de recorrido derivadas de competencias y diagnóstico, no de etiquetas.

## Fuera de alcance

- Backend remoto, login, sincronización cloud o intercambio automático.
- Inferir que `not_covered_in_source` significa que Agus desconoce el tema.
- Duplicar módulos académicos por estudiante.
- Personalización completa de Agus sin fuentes personales; `sources/personal/agus/` está actualmente vacío.
- Diagnóstico como simulacro exhaustivo.

## Requisitos funcionales

- FR-SP-001: Crear perfiles `sofia` y `agus` con IDs estables y almacenamiento local independiente.
- FR-SP-002: Mantener un único currículum común; solo perfil, plan, diagnóstico, competencias e historial divergen.
- FR-SP-003: Registrar cobertura, profundidad, terminología, procedimientos, evaluación y solapamientos del crosswalk.
- FR-SP-004: Admitir estados `equivalent`, `partially_equivalent`, `different_depth`, `terminology_mismatch`, `not_covered_in_source`, `conflicting` y `unknown`.
- FR-SP-005: Ejecutar diagnóstico inicial con interpretación, recuperación breve, estructura/diagrama, procedimiento corto, detección de error y transferencia acotada.
- FR-SP-006: No mostrar soluciones antes de cerrar la respuesta del diagnóstico.
- FR-SP-007: Registrar evidencia por competencia, intentos y nivel de ayuda dentro del perfil correspondiente.
- FR-SP-008: Generar recomendaciones privadas sin cambiar el contenido común.
- FR-SP-009: Permitir un modo `intensive` de 9 días para Agus cuando no existan fuentes personales.

## Requisitos no funcionales

- NFR-SP-001: Las claves de persistencia deben incluir `studentId` y ser independientes por diseño.
- NFR-SP-002: El cambio de perfil no puede revelar ni cargar historial del otro estudiante.
- NFR-SP-003: El perfil debe ser serializable, versionado y migrable sin almacenar contenido académico duplicado.
- NFR-SP-004: La primera versión debe funcionar sin red; el repositorio local actual es el límite de persistencia aprobado.

## Requisitos académicos y pedagógicos

- ACAD-SP-001: El diagnóstico debe cubrir competencias del mapa G3 con fuentes y criterios verificables.
- ACAD-SP-002: La ausencia de un tema en las fuentes de Agus se marca `not_covered_in_source`, no como desconocimiento.
- ACAD-SP-003: Los conflictos de terminología o procedimiento se conservan visibles.
- ACAD-SP-004: Sin fuentes personales de Agus, el curso usa únicamente el currículum común validado y el diagnóstico; no fabrica crosswalk.
- PED-SP-001: No usar pistas de longitud, formulación u opciones para volver deducible la respuesta.
- PED-SP-002: La evidencia asistida no equivale a independiente.
- PED-SP-003: El diagnóstico debe ser breve, variado y accionable.

## Criterios de aceptación

- Given dos perfiles, When se guarda progreso en Sofía, Then la carga de Agus no contiene sus lecciones, intentos, pistas, planes ni historial.
- Given el currículum común, When se cambia de perfil, Then los IDs y fuentes de contenido son iguales.
- Given fuentes personales de Agus ausentes, When se prepara el crosswalk, Then se genera estado `unknown`/faltante sin fabricar equivalencias.
- Given un diagnóstico, When la estudiante responde, Then la solución permanece oculta hasta cerrar el intento.
- Given resultados con ayuda, When se actualiza competencia, Then la evidencia queda asistida y no se contabiliza como independiente.
- Given una instalación sin red, When se inicia un perfil, Then puede cargar y guardar localmente.

## Decisiones abiertas

- Selector inicial confirmado; la instalación puede contener ambos perfiles y cambiar entre ellos.
- Servidor local existente confirmado como opción, con scope por `studentId` y fallback local.
- Batería diagnóstica de seis tipos aprobada; sus ítems concretos se producirán en etapas de contenido posteriores.
- El horizonte intensivo de Agus queda fijado en 9 días; su carga diaria y orden de unidades se concretarán en el plan del prompt 13.
