import { useState, useEffect, useRef } from 'react'
import { listLogs, getLog } from '../lib/api.js'
import { RISK, TYPE_CIBLE, fmtDateTime, timeAgo } from '../lib/format.js'
import { Badge, Pagination, EmptyState, TableSkeleton } from '../components/ui.jsx'
import { IconClose, IconAlert } from '../lib/icons.jsx'

const arr = (v) => (Array.isArray(v) ? v : v ? [v] : [])

export default function Logs({ search }) {
  const [page, setPage] = useState(1)
  const [typeCible, setTypeCible] = useState('')
  const [source, setSource] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailId, setDetailId] = useState(null)
  const pageSize = useRef(10)

  const load = () => {
    setLoading(true)
    listLogs({ page, type_cible: typeCible, source, search: search || '' })
      .then((d) => {
        setData(d)
        if (d.results?.length > pageSize.current) pageSize.current = d.results.length
      })
      .catch(() => setData({ results: [], count: 0 }))
      .finally(() => setLoading(false))
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page, typeCible, source, search])
  useEffect(() => setPage(1), [typeCible, source, search])

  const rows = data?.results || []

  return (
    <>
      <div className="page-intro">
        <h2>Logs d’analyse</h2>
        <p>Journal des analyses effectuées par canal (API, USSD, bot, extension…).</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <select className="select" value={typeCible} onChange={(e) => setTypeCible(e.target.value)}>
            <option value="">Tous les types</option>
            {Object.entries(TYPE_CIBLE).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <div className="search-inline">
            <input placeholder="Filtrer par source (api, ussd…)" value={source} onChange={(e) => setSource(e.target.value)} />
          </div>
          <span className="grow" />
        </div>

        <div className="table-wrap">
          {loading ? (
            <TableSkeleton cols={5} />
          ) : rows.length === 0 ? (
            <EmptyState label="Aucun log" />
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Cible</th>
                  <th>Type</th>
                  <th>Niveau</th>
                  <th>Score</th>
                  <th>Source</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-strong mono" style={{ cursor: 'pointer', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} onClick={() => setDetailId(r.id)} title={r.cible}>
                      {r.cible}
                    </td>
                    <td><Badge>{TYPE_CIBLE[r.type_cible] || r.type_cible}</Badge></td>
                    <td><Badge kind="risk" value={r.niveau_risque} /></td>
                    <td style={{ fontWeight: 800, color: (RISK[r.niveau_risque] || {}).color }}>{r.score_risque ?? 0}</td>
                    <td><Badge>{r.source || '—'}</Badge></td>
                    <td className="muted nowrap">{timeAgo(r.date_analyse)}</td>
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

      {detailId && <LogDrawer id={detailId} onClose={() => setDetailId(null)} />}
    </>
  )
}

function LogDrawer({ id, onClose }) {
  const [item, setItem] = useState(null)
  useEffect(() => {
    getLog(id).then(setItem).catch(() => setItem(false))
  }, [id])

  const indices = arr(item?.indices)

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="grow">
            <div className="crumb faint" style={{ fontSize: 12 }}>LOG #{id}</div>
            <h3>Détail de l’analyse</h3>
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
              <div className="card-body">
                <dl className="kv">
                  <dt>Cible</dt>
                  <dd className="mono cell-strong" style={{ wordBreak: 'break-all' }}>{item.cible}</dd>
                  <dt>Type</dt>
                  <dd><Badge>{TYPE_CIBLE[item.type_cible] || item.type_cible}</Badge></dd>
                  <dt>Niveau de risque</dt>
                  <dd><Badge kind="risk" value={item.niveau_risque} /></dd>
                  <dt>Score</dt>
                  <dd className="cell-strong">{item.score_risque ?? 0} / 100</dd>
                  <dt>Canal source</dt>
                  <dd><Badge>{item.source || '—'}</Badge></dd>
                  <dt>Date</dt>
                  <dd>{fmtDateTime(item.date_analyse)}</dd>
                </dl>
              </div>
            </div>

            {indices.length > 0 && (
              <div className="card">
                <div className="card-head"><h3>Indices</h3></div>
                <div className="card-body">
                  <ul className="indices">
                    {indices.map((ix, i) => (
                      <li key={i}><IconAlert />{typeof ix === 'string' ? ix : JSON.stringify(ix)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
