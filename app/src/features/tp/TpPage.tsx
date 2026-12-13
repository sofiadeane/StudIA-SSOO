import { Link } from 'react-router-dom'
import { tours } from '../../course'
import { shortPath, useTpSnapshot } from '../../course/tpSnapshot'
import { useLearning } from '../../learning/LearningContext'
import { Callout, PageHeader, ProgressBar } from '../../ui/primitives'
import { RichText } from '../../ui/RichText'
import { buildLayerMap, LAYERS } from './layerMap'
import { RepoTree } from './RepoTree'
import s from './tp.module.css'

export default function TpPage() {
  const { state } = useLearning()
  const snap = useTpSnapshot()

  return (
    <div>
      <PageHeader
        kicker="🧩 Entender el TP"
        title="Proyecto de referencia, por dentro"
        lead="No es un árbol de archivos para mirar: son recorridos que te dicen dónde entrar, qué mirar y por qué está así."
      />

      <h2 className={s.h2}>🧭 Recorridos guiados</h2>
      <div className={s.tourGrid}>
        {tours.map((t) => {
          const seen = t.steps.filter((_, i) => state.lessonsSeen[`tour:${t.id}:${i}`]).length
          return (
            <Link key={t.id} to={`/tp/recorrido/${t.id}`} className={s.tourCard}>
              <span className={s.tourEmoji} aria-hidden>
                {t.emoji}
              </span>
              <h3>{t.title}</h3>
              <p>
                <RichText text={t.goal} />
              </p>
              <ProgressBar value={seen / t.steps.length} label={`${seen}/${t.steps.length} pasos`} color="var(--cobalt-soft)" />
            </Link>
          )
        })}
      </div>

      <h2 className={s.h2}>🗺️ Mapa del backend: entidad × capa</h2>
      <p className={s.lead}>Cada fila es una entidad y cada columna una capa. Una celda vacía también dice algo: por ejemplo, Perfil no tiene repositorio propio.</p>
      {snap.status === 'ready' ? (
        <>
          <div className={s.matrixWrap} role="region" aria-label="Matriz entidad por capa" tabIndex={0}>
            <table className={s.matrix}>
              <thead>
                <tr>
                  <th scope="col">Entidad</th>
                  {LAYERS.map((l) => (
                    <th key={l.role} scope="col">
                      <span className={s.layerDot} style={{ background: l.color }} />
                      {l.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {buildLayerMap(snap.snapshot).map((row) => (
                  <tr key={row.entity.id}>
                    <th scope="row">{row.entity.label}</th>
                    {row.cells.map(({ layer, file }) => (
                      <td key={layer.role}>
                        {file ? (
                          <Link to={`/tp/archivo?path=${encodeURIComponent(file.path)}`} className={s.cell} style={{ background: layer.color }} title={shortPath(file.path)}>
                            {file.path.split('/').pop()?.replace('.js', '')}
                          </Link>
                        ) : (
                          <span className={s.cellEmpty} aria-label="sin archivo">
                            —
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={s.snapNote}>
            Snapshot del commit <code>{snap.snapshot.commit}</code>. Para actualizarlo: <code>npm run sync-tp</code>.
          </p>

          <h2 className={s.h2}>📁 Todo el repo</h2>
          <RepoTree root={snap.snapshot.tree} />
        </>
      ) : snap.status === 'loading' ? (
        <p aria-busy="true">Cargando el código del TP…</p>
      ) : (
        <Callout tone="warning">No se pudo cargar el snapshot: {snap.error.message}</Callout>
      )}
    </div>
  )
}
