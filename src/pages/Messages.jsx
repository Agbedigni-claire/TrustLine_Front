import { useState, useEffect, useRef } from 'react'
import { listMessages, getMessage } from '../lib/api.js'
import { RISK, fmtDateTime, timeAgo } from '../lib/format.js'
import { Badge, Pagination, EmptyState, TableSkeleton } from '../components/ui.jsx'
import { ScoreRing } from '../components/charts.jsx'
import { IconClose, IconAlert, IconLink, IconPhone } from '../lib/icons.jsx'

const arr = (v) => (Array.isArray(v) ? v : v ? [v] : [])

export default function Messages({ search }) {
  const [page, setPage] = useState(1)
  const [verdict, setVerdict] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [detailId, setDetailId] = useState(null)
  const pageSize = useRef(10)

  const load = () => {
    setLoading(true)
    listMessages({ page, verdict, search: search || '' })
      .then((d) => {
        setData(d)
        if (d.results?.length > pageSize.current) pageSize.current = d.results.length
      })
      .catch(() => setData({ results: [], count: 0 }))
      .finally(() => setLoading(false))
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page, verdict, search])
  useEffect(() => setPage(1), [verdict, search])

  const rows = data?.results || []

  return (
    <>
      <div className="page-intro">
        <h2>Messages analysés</h2>
        <p>SMS et messages passés au moteur de détection Trustline.</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <select className="select" value={verdict} onChange={(e) => setVerdict(e.target.value)}>
            <option value="">Tous les verdicts</option>
            {Object.entries(RISK).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <span className="grow" />
        </div>

        <div className="table-wrap">
          {loading ? (
            <TableSkeleton cols={4} />
          ) : rows.length === 0 ? (
            <EmptyState label="Aucun message analysé" />
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Contenu</th>
                  <th>Verdict</th>
                  <th>Score</th>
                  <th>Analysé</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-strong" style={{ cursor: 'pointer', maxWidth: 420, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} onClick={() => setDetailId(r.id)} title={r.contenu}>
                      {r.contenu}
                    </td>
                    <td><Badge kind="risk" value={r.verdict} /></td>
                    <td style={{ fontWeight: 800, color: (RISK[r.verdict] || {}).color }}>{r.score_risque ?? 0}</td>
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

      {detailId && <MessageDrawer id={detailId} onClose={() => setDetailId(null)} />}
    </>
  )
}

function MessageDrawer({ id, onClose }) {
  const [item, setItem] = useState(null)
  useEffect(() => {
    getMessage(id).then(setItem).catch(() => setItem(false))
  }, [id])

  const risk = RISK[item?.verdict] || {}
  const indices = arr(item?.indices_detectes)
  const liens = arr(item?.liens_extraits)
  const numeros = arr(item?.numeros_extraits)

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="grow">
            <div className="crumb faint" style={{ fontSize: 12 }}>MESSAGE #{id}</div>
            <h3>Analyse du message</h3>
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
                <div>
                  <Badge kind="risk" value={item.verdict} />
                  <div className="muted" style={{ fontSize: 13, marginTop: 10 }}>
                    Analysé le {fmtDateTime(item.date_analyse)}
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-head"><h3>Contenu</h3></div>
              <div className="card-body" style={{ fontSize: 14, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {item.contenu}
              </div>
            </div>

            {indices.length > 0 && (
              <div className="card">
                <div className="card-head"><h3>Indices détectés</h3></div>
                <div className="card-body">
                  <ul className="indices">
                    {indices.map((ix, i) => (
                      <li key={i}><IconAlert />{typeof ix === 'string' ? ix : JSON.stringify(ix)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {(liens.length > 0 || numeros.length > 0) && (
              <div className="card">
                <div className="card-head"><h3>Éléments extraits</h3></div>
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {liens.map((l, i) => (
                    <div key={`l${i}`} className="row gap-8 mono" style={{ fontSize: 13, wordBreak: 'break-all' }}>
                      <IconLink style={{ width: 15, height: 15, color: 'var(--info)', flexShrink: 0 }} />{l}
                    </div>
                  ))}
                  {numeros.map((n, i) => (
                    <div key={`n${i}`} className="row gap-8 mono" style={{ fontSize: 13 }}>
                      <IconPhone style={{ width: 15, height: 15, color: 'var(--emerald-600)', flexShrink: 0 }} />{n}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
