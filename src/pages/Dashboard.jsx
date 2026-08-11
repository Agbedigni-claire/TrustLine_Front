import { getStats, getHealth } from '../lib/api.js'
import { useAsync } from '../lib/useList.js'
import { Donut, Legend, BarList } from '../components/charts.jsx'
import { Spinner, EmptyState, Badge } from '../components/ui.jsx'
import {
  CATEGORIES, STATUT, CHART_COLORS, fmtNum, riskFromScore,
} from '../lib/format.js'
import {
  IconFlag, IconPhone, IconActivity, IconShieldCheck, IconTrend, IconRefresh,
} from '../lib/icons.jsx'

// --- Normalisation des agrégats (clés variables côté API) ---
const pick = (o, keys) => {
  for (const k of keys) if (o?.[k] !== undefined && o?.[k] !== null) return o[k]
  return undefined
}
const val = (o) => Number(pick(o, ['count', 'total', 'nombre', 'nombre_signalements', 'n', 'value']) ?? 0)

function catList(arr = []) {
  return arr.map((o, i) => {
    const code = pick(o, ['categorie', 'categorie__code', 'code', 'categorie_code', 'label'])
    return { label: CATEGORIES[code] || code || `Catégorie ${i + 1}`, value: val(o), color: CHART_COLORS[i % CHART_COLORS.length] }
  })
}
function statutList(arr = []) {
  const colorFor = { en_attente: 'var(--risk-mid)', valide: 'var(--risk-low)', conteste: 'var(--info)', rejete: '#97a2b5' }
  return arr.map((o) => {
    const code = pick(o, ['statut', 'statut__code', 'code', 'label'])
    return { label: STATUT[code]?.label || code || '—', value: val(o), color: colorFor[code] || '#97a2b5', code }
  })
}
function topNums(arr = []) {
  return arr.map((o) => ({
    numero: pick(o, ['numero', 'cible', 'numero__numero']) || '—',
    count: val(o),
    score: Number(pick(o, ['score_risque', 'score']) ?? 0),
  }))
}

const KPI = ({ icon: Icon, value, label, tint, iconBg, iconColor, trend }) => (
  <div className="kpi" style={{ '--tint': tint }}>
    <div className="kpi-icon" style={{ background: iconBg, color: iconColor }}>
      <Icon />
    </div>
    <div className="kpi-val">{value}</div>
    <div className="kpi-label">{label}</div>
    {trend && (
      <div className="kpi-trend" style={{ color: 'var(--risk-low)' }}>
        <IconTrend style={{ width: 13, height: 13 }} />
        {trend}
      </div>
    )}
  </div>
)

export default function Dashboard() {
  const { data, loading, error, reload } = useAsync(() => getStats(), [])
  const { data: health } = useAsync(() => getHealth().catch(() => null), [])

  if (loading) return <Spinner full />
  if (error)
    return (
      <EmptyState
        label="Impossible de charger les statistiques"
        hint={error.status === 401 ? 'Session expirée — reconnectez-vous.' : error.message}
      />
    )

  const cats = catList(data.signalements_par_categorie)
  const statuts = statutList(data.signalements_par_statut)
  const tops = topNums(data.top_numeros_signales)
  const enAttente = statuts.find((s) => s.code === 'en_attente')?.value || 0

  return (
    <>
      <div className="page-intro" style={{ display: 'flex', alignItems: 'center' }}>
        <div className="grow">
          <h2>Vue d’ensemble</h2>
          <p>Activité de détection et de signalement communautaire — Trustline.</p>
        </div>
        <div className="row gap-12">
          {health && (
            <span className="badge badge-low"><span className="dot" />Service en ligne</span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={reload}>
            <IconRefresh /> Actualiser
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <KPI
          icon={IconFlag}
          value={fmtNum(data.total_signalements)}
          label="Signalements reçus"
          tint="rgba(30,203,133,.10)"
          iconBg="var(--emerald-50)"
          iconColor="var(--emerald-600)"
        />
        <KPI
          icon={IconPhone}
          value={fmtNum(data.total_numeros_suivis)}
          label="Numéros suivis"
          tint="rgba(27,42,74,.08)"
          iconBg="#e9edf5"
          iconColor="var(--navy-700)"
        />
        <KPI
          icon={IconActivity}
          value={fmtNum(data.total_analyses)}
          label="Analyses effectuées"
          tint="rgba(47,125,225,.10)"
          iconBg="var(--info-bg)"
          iconColor="var(--info)"
        />
        <KPI
          icon={IconShieldCheck}
          value={fmtNum(enAttente)}
          label="En attente de modération"
          tint="rgba(232,151,26,.12)"
          iconBg="var(--risk-mid-bg)"
          iconColor="var(--risk-mid)"
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Signalements par catégorie</h3></div>
          <div className="card-body">
            {cats.length ? <BarList data={cats} /> : <EmptyState label="Aucun signalement" />}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Répartition par statut</h3></div>
          <div className="card-body" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            {statuts.length ? (
              <>
                <Donut data={statuts} />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <Legend data={statuts} />
                </div>
              </>
            ) : (
              <EmptyState label="Aucune donnée" />
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h3>Top numéros les plus signalés</h3></div>
        <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
          {tops.length ? (
            <div className="top-list">
              {tops.map((t, i) => {
                const lvl = riskFromScore(t.score)
                return (
                  <div className="top-item" key={i}>
                    <span className="top-rank">{i + 1}</span>
                    <span className="mono cell-strong">{t.numero}</span>
                    <span className="grow" />
                    <span className="muted" style={{ fontSize: 13 }}>
                      {t.count} signalement{t.count > 1 ? 's' : ''}
                    </span>
                    {t.score > 0 && <Badge kind="risk" value={lvl} />}
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState label="Aucun numéro signalé" />
          )}
        </div>
      </div>
    </>
  )
}
