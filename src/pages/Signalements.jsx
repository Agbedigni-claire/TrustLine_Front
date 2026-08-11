import { useState, useEffect, useRef } from 'react'
import {
  listSignalements, getSignalement, modererSignalement, modererLot, exportSignalementsCsv,
} from '../lib/api.js'
import {
  TYPE_CIBLE, CATEGORIES, STATUT, fmtDateTime, timeAgo,
} from '../lib/format.js'
import { Badge, Pagination, EmptyState, TableSkeleton } from '../components/ui.jsx'
import {
  IconDownload, IconCheck, IconX, IconClose, IconAlert,
} from '../lib/icons.jsx'

const ACTIONS = [
  { key: 'valide', label: 'Valider', cls: 'btn-primary', icon: IconCheck },
  { key: 'conteste', label: 'Contester', cls: 'btn-ghost', icon: IconAlert },
  { key: 'rejete', label: 'Rejeter', cls: 'btn-danger', icon: IconX },
]

export default function Signalements({ search }) {
  const [page, setPage] = useState(1)
  const [statut, setStatut] = useState('')
  const [categorie, setCategorie] = useState('')
  const [typeCible, setTypeCible] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(new Set())
  const [detailId, setDetailId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const pageSize = useRef(10)

  const load = () => {
    setLoading(true)
    listSignalements({ page, statut, categorie, type_cible: typeCible, search: search || '' })
      .then((d) => {
        setData(d)
        if (d.results?.length > pageSize.current) pageSize.current = d.results.length
      })
      .catch(() => setData({ results: [], count: 0 }))
      .finally(() => setLoading(false))
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page, statut, categorie, typeCible, search])
  useEffect(() => setPage(1), [statut, categorie, typeCible, search])
  useEffect(() => setSelected(new Set()), [page, statut, categorie, typeCible, search])

  const rows = data?.results || []
  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id))

  const toggleAll = () =>
    setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)))
  const toggle = (id) => {
    const n = new Set(selected)
    if (n.has(id)) n.delete(id)
    else n.add(id)
    setSelected(n)
  }

  const flash = (msg, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2600)
  }

  const doModerate = async (id, action) => {
    setBusy(true)
    try {
      await modererSignalement(id, action)
      flash('Signalement modéré.')
      setDetailId(null)
      load()
    } catch {
      flash('Échec de la modération.', false)
    } finally {
      setBusy(false)
    }
  }

  const doBulk = async (action) => {
    if (!selected.size) return
    setBusy(true)
    try {
      await modererLot([...selected], action)
      flash(`${selected.size} signalement(s) modéré(s).`)
      setSelected(new Set())
      load()
    } catch {
      flash('Échec de la modération en lot.', false)
    } finally {
      setBusy(false)
    }
  }

  const doExport = async () => {
    try {
      const res = await exportSignalementsCsv()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `trustline-signalements-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      flash('Export impossible.', false)
    }
  }

  return (
    <>
      <div className="page-intro">
        <h2>Signalements communautaires</h2>
        <p>Modérez les signalements de numéros, liens et messages frauduleux.</p>
      </div>

      {toast && (
        <div className={`alert ${toast.ok ? 'alert-ok' : 'alert-error'}`}>{toast.msg}</div>
      )}

      <div className="card">
        <div className="toolbar">
          <select className="select" value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">Tous les statuts</option>
            {Object.entries(STATUT).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <select className="select" value={categorie} onChange={(e) => setCategorie(e.target.value)}>
            <option value="">Toutes catégories</option>
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select className="select" value={typeCible} onChange={(e) => setTypeCible(e.target.value)}>
            <option value="">Tous les types</option>
            {Object.entries(TYPE_CIBLE).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <span className="grow" />
          <button className="btn btn-ghost btn-sm" onClick={doExport}>
            <IconDownload /> Exporter CSV
          </button>
        </div>

        {selected.size > 0 && (
          <div className="bulkbar">
            <b>{selected.size}</b> sélectionné(s)
            <span className="grow" />
            {ACTIONS.map((a) => (
              <button
                key={a.key}
                className={`btn btn-sm ${a.key === 'valide' ? 'btn-primary' : 'btn-ghost'}`}
                disabled={busy}
                onClick={() => doBulk(a.key)}
                style={a.key !== 'valide' ? { background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'transparent' } : undefined}
              >
                {a.label}
              </button>
            ))}
            <button className="icon-btn" onClick={() => setSelected(new Set())} style={{ width: 30, height: 30 }}>
              <IconClose />
            </button>
          </div>
        )}

        <div className="table-wrap">
          {loading ? (
            <TableSkeleton cols={7} />
          ) : rows.length === 0 ? (
            <EmptyState label="Aucun signalement" hint="Ajustez les filtres ou la recherche." />
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>
                    <input type="checkbox" className="checkbox" checked={allChecked} onChange={toggleAll} />
                  </th>
                  <th>Cible</th>
                  <th>Type</th>
                  <th>Catégorie</th>
                  <th>Statut</th>
                  <th>Reçu</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={selected.has(r.id)}
                        onChange={() => toggle(r.id)}
                      />
                    </td>
                    <td className="cell-strong mono" style={{ cursor: 'pointer', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} onClick={() => setDetailId(r.id)} title={r.cible}>
                      {r.cible}
                    </td>
                    <td><Badge>{TYPE_CIBLE[r.type_cible] || r.type_cible}</Badge></td>
                    <td className="muted">{CATEGORIES[r.categorie_code] || r.categorie_libelle || '—'}</td>
                    <td><Badge kind="statut" value={r.statut} /></td>
                    <td className="muted nowrap" title={fmtDateTime(r.date_creation)}>{timeAgo(r.date_creation)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(r.id)}>Examiner</button>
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
        <DetailDrawer
          id={detailId}
          busy={busy}
          onClose={() => setDetailId(null)}
          onModerate={doModerate}
        />
      )}
    </>
  )
}

function DetailDrawer({ id, busy, onClose, onModerate }) {
  const [item, setItem] = useState(null)
  useEffect(() => {
    getSignalement(id).then(setItem).catch(() => setItem(false))
  }, [id])

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="grow">
            <div className="crumb faint" style={{ fontSize: 12 }}>SIGNALEMENT #{id}</div>
            <h3>Examen du signalement</h3>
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
                  <dt>Catégorie</dt>
                  <dd>{CATEGORIES[item.categorie_code] || item.categorie_libelle || item.categorie || '—'}</dd>
                  <dt>Statut actuel</dt>
                  <dd><Badge kind="statut" value={item.statut} /></dd>
                  {item.numero && (<><dt>Numéro lié</dt><dd className="mono">{item.numero}</dd></>)}
                  <dt>Déclarant</dt>
                  <dd className="mono faint">{item.declarant || '—'}</dd>
                  <dt>Reçu le</dt>
                  <dd>{fmtDateTime(item.date_creation)}</dd>
                </dl>
              </div>
            </div>

            {item.commentaire && (
              <div className="card">
                <div className="card-head"><h3>Commentaire du déclarant</h3></div>
                <div className="card-body" style={{ fontSize: 14 }}>{item.commentaire}</div>
              </div>
            )}

            <div className="card">
              <div className="card-head"><h3>Décision de modération</h3></div>
              <div className="card-body" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {ACTIONS.map((a) => (
                  <button
                    key={a.key}
                    className={`btn ${a.cls}`}
                    disabled={busy}
                    onClick={() => onModerate(id, a.key)}
                  >
                    <a.icon /> {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
