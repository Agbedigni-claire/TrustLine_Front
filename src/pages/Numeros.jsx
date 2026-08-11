import { useState, useEffect, useRef } from 'react'
import { listNumeros, getNumero, numeroToWhitelist, numeroSignalements } from '../lib/api.js'
import { RISK, CATEGORIES, fmtDateTime, timeAgo, fmtNum } from '../lib/format.js'
import { Badge, Pagination, EmptyState, TableSkeleton } from '../components/ui.jsx'
import { ScoreRing } from '../components/charts.jsx'
import { IconClose, IconShieldCheck } from '../lib/icons.jsx'

export default function Numeros({ search }) {
  const [page, setPage] = useState(1)
  const [niveau, setNiveau] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailId, setDetailId] = useState(null)
  const [toast, setToast] = useState(null)
  const pageSize = useRef(10)

  const load = () => {
    setLoading(true)
    listNumeros({ page, niveau_risque: niveau, search: search || '' })
      .then((d) => {
        setData(d)
        if (d.results?.length > pageSize.current) pageSize.current = d.results.length
      })
      .catch(() => setData({ results: [], count: 0 }))
      .finally(() => setLoading(false))
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page, niveau, search])
  useEffect(() => setPage(1), [niveau, search])

  const rows = data?.results || []
  const flash = (msg, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2600)
  }

  return (
    <>
      <div className="page-intro">
        <h2>Numéros suivis</h2>
        <p>Réputation des numéros basée sur les signalements communautaires.</p>
      </div>

      {toast && <div className={`alert ${toast.ok ? 'alert-ok' : 'alert-error'}`}>{toast.msg}</div>}

      <div className="card">
        <div className="toolbar">
          <select className="select" value={niveau} onChange={(e) => setNiveau(e.target.value)}>
            <option value="">Tous les niveaux</option>
            {Object.entries(RISK).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <span className="grow" />
        </div>

        <div className="table-wrap">
          {loading ? (
            <TableSkeleton cols={6} />
          ) : rows.length === 0 ? (
            <EmptyState label="Aucun numéro" />
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Numéro</th>
                  <th>Score</th>
                  <th>Niveau</th>
                  <th>Signalements</th>
                  <th>Dernier</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-strong mono" style={{ cursor: 'pointer' }} onClick={() => setDetailId(r.id)}>
                      {r.numero}
                      {r.est_liste_blanche && (
                        <span className="badge badge-low" style={{ marginLeft: 8 }}>
                          <IconShieldCheck style={{ width: 12, height: 12 }} /> Officiel
                        </span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontWeight: 800, color: (RISK[r.niveau_risque] || {}).color }}>
                        {r.score_risque ?? 0}
                      </span>
                      <span className="faint" style={{ fontSize: 12 }}> /100</span>
                    </td>
                    <td><Badge kind="risk" value={r.niveau_risque} /></td>
                    <td>{fmtNum(r.nombre_signalements)}</td>
                    <td className="muted nowrap">{timeAgo(r.date_dernier_signalement)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(r.id)}>Détails</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {!loading && rows.length > 0 && (
          <Pagination page={page} count={data.count} pageSize={pageSize.current} onPage={setPage} />
        )}
      </div>

      {detailId && (
        <NumeroDrawer
          id={detailId}
          onClose={() => setDetailId(null)}
          onWhitelisted={(msg) => { flash(msg); load() }}
        />
      )}
    </>
  )
}

function NumeroDrawer({ id, onClose, onWhitelisted }) {
  const [item, setItem] = useState(null)
  const [reports, setReports] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getNumero(id).then(setItem).catch(() => setItem(false))
    numeroSignalements(id).then((d) => setReports(d.results || [])).catch(() => setReports([]))
  }, [id])

  const addWhitelist = async () => {
    setBusy(true)
    try {
      const updated = await numeroToWhitelist(id)
      setItem(updated)
      onWhitelisted('Numéro ajouté à la liste blanche.')
    } catch {
      onWhitelisted('Échec de l’ajout à la liste blanche.', false)
    } finally {
      setBusy(false)
    }
  }

  const risk = RISK[item?.niveau_risque] || {}

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="grow">
            <div className="crumb faint" style={{ fontSize: 12 }}>NUMÉRO #{id}</div>
            <h3 className="mono">{item?.numero || '…'}</h3>
          </div>
          <button className="icon-btn" onClick={onClose}><IconClose /></button>
        </div>

        {item === null ? (
          <div className="drawer-body"><div className="spinner" /></div>
        ) : item === false ? (
          <div className="drawer-body"><EmptyState label="Introuvable" /></div>
        ) : (
          <div className="drawer-body">
            <div className="card">
              <div className="card-body" style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                <ScoreRing score={item.score_risque ?? 0} color={risk.color || 'var(--emerald-500)'} />
                <div style={{ flex: 1 }}>
                  <Badge kind="risk" value={item.niveau_risque} />
                  <div style={{ marginTop: 12, fontSize: 14 }}>
                    <b>{fmtNum(item.nombre_signalements)}</b> signalement(s)
                  </div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                    Dernier : {fmtDateTime(item.date_dernier_signalement)}
                  </div>
                  {item.est_liste_blanche && (
                    <div className="badge badge-low" style={{ marginTop: 10 }}>
                      <IconShieldCheck style={{ width: 13, height: 13 }} /> Numéro officiel
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!item.est_liste_blanche && (
              <button className="btn btn-navy btn-block" disabled={busy} onClick={addWhitelist}>
                <IconShieldCheck /> Marquer comme numéro officiel (liste blanche)
              </button>
            )}

            <div className="card">
              <div className="card-head"><h3>Signalements liés</h3></div>
              <div className="card-body" style={{ padding: reports?.length ? 0 : 20 }}>
                {reports === null ? (
                  <div className="spinner" />
                ) : reports.length === 0 ? (
                  <EmptyState label="Aucun signalement lié" />
                ) : (
                  <div className="table-wrap">
                    <table className="tbl">
                      <thead>
                        <tr><th>Catégorie</th><th>Statut</th><th>Date</th></tr>
                      </thead>
                      <tbody>
                        {reports.map((s) => (
                          <tr key={s.id}>
                            <td>{CATEGORIES[s.categorie_code] || s.categorie_libelle || '—'}</td>
                            <td><Badge kind="statut" value={s.statut} /></td>
                            <td className="muted nowrap">{timeAgo(s.date_creation)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
