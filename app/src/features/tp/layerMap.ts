/**
 * Arma la matriz entidad × capa del backend a partir del snapshot.
 * Las entidades son las del TP (src/models + busqueda + healthCheck);
 * los archivos se asignan por prefijo del nombre y rol de carpeta.
 */
import type { TpSnapshot } from '../../course/tpSnapshot'

export const LAYERS = [
  { role: 'route', label: 'Ruta', color: 'var(--yellow)' },
  { role: 'validation', label: 'Validación', color: 'var(--pink)' },
  { role: 'controller', label: 'Controller', color: 'var(--cobalt-soft)' },
  { role: 'service', label: 'Service', color: 'var(--violet-soft)' },
  { role: 'repository', label: 'Repository', color: 'var(--lime)' },
  { role: 'schema', label: 'Schema', color: 'var(--mint)' },
  { role: 'model', label: 'Model', color: '#ffd9b8' },
] as const

export const ENTITIES = [
  { id: 'habilidad', label: 'Habilidad' },
  { id: 'colectivo', label: 'Colectivo' },
  { id: 'proyecto', label: 'Proyecto' },
  { id: 'perfil', label: 'Perfil' },
  { id: 'personacolaboradora', label: 'PersonaColaboradora' },
  { id: 'colaboracion', label: 'Colaboración' },
  { id: 'mensaje', label: 'Mensaje' },
  { id: 'busqueda', label: 'Búsqueda' },
  { id: 'healthcheck', label: 'HealthCheck' },
] as const

export type LayerRole = (typeof LAYERS)[number]['role']

const ROLE_DIR: Record<LayerRole, string> = {
  route: '/routes/',
  validation: '/middlewares/validations/',
  controller: '/controllers/',
  service: '/services/',
  repository: '/repositories/',
  schema: '/schemas/',
  model: '/models/',
}

export function buildLayerMap(snapshot: TpSnapshot) {
  const backend = snapshot.files.filter((f) => f.path.startsWith('packages/backend/src/'))
  return ENTITIES.map((entity) => ({
    entity,
    cells: LAYERS.map((layer) => {
      const file = backend.find((f) => {
        const base = f.path.split('/').pop()!.toLowerCase()
        return f.path.includes(ROLE_DIR[layer.role]) && base.startsWith(entity.id)
      })
      return { layer, file }
    }),
  }))
}
