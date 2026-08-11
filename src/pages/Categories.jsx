import { listCategories } from '../lib/api.js'
import { useAsync } from '../lib/useList.js'
import { CATEGORIES, CHART_COLORS } from '../lib/format.js'
import { Spinner, EmptyState } from '../components/ui.jsx'
import { IconTag } from '../lib/icons.jsx'

export default function Categories() {
  const { data, loading, error } = useAsync(() => listCategories(), [])

  if (loading) return <Spinner full />
  if (error) return <EmptyState label="Impossible de charger les catégories" hint={error.message} />

  const cats = Array.isArray(data) ? data : data?.results || []

  return (
    <>
      <div className="page-intro">
        <h2>Catégories d’arnaque</h2>
        <p>Typologie utilisée pour classer les signalements et les analyses.</p>
      </div>

      {cats.length === 0 ? (
        <EmptyState label="Aucune catégorie" />
      ) : (
        <div className="grid-3">
          {cats.map((c, i) => {
            const color = CHART_COLORS[i % CHART_COLORS.length]
            return (
              <div className="card" key={c.id}>
                <div className="card-body">
                  <div
                    className="kpi-icon"
                    style={{ background: `${color}1a`, color, marginBottom: 14 }}
                  >
                    <IconTag />
                  </div>
                  <h3 style={{ fontSize: 16 }}>{c.libelle || CATEGORIES[c.code] || c.code}</h3>
                  <div className="mono faint" style={{ fontSize: 12, marginTop: 4 }}>{c.code}</div>
                  {c.description && (
                    <p className="muted" style={{ fontSize: 13.5, marginTop: 10 }}>{c.description}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
