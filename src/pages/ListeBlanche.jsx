import { useState, useEffect, useRef } from 'react'
import { listListeBlanche, createListeBlanche, deleteListeBlanche } from '../lib/api.js'
import { fmtDateTime } from '../lib/format.js'
import { Pagination, EmptyState, TableSkeleton } from '../components/ui.jsx'
import { IconPlus, IconTrash, IconShieldCheck, IconBuilding } from '../lib/icons.jsx'

export default function ListeBlanche() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [confirmDel, setConfirmDel] = useState(null)
  const [toast, setToast] = useState(null)
  const pageSize = useRef(10)

  const load = () => {
    setLoading(true)
    listListeBlanche({ page })
      .then((d) => {
        setData(d)
        if (d.results?.length > pageSize.current) pageSize.current = d.results.length
      })
      .catch(() => setData({ results: [], count: 0 }))
      .finally(() => setLoading(false))
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [page])

  const rows = data?.results || []
  const flash = (msg, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2600)
  }

  const remove = async (id) => {
    try {
      await deleteListeBlanche(id)
      flash('Numéro retiré de la liste blanche.')
      setConfirmDel(null)
      load()
    } catch {
      flash('Suppression impossible.', false)
    }
  }

  return (
    <>
      <div className="page-intro" style={{ display: 'flex', alignItems: 'flex-end' }}>
        <div className="grow">
          <h2>Liste blanche</h2>
          <p>Numéros officiels protégés (banques, opérateurs, administrations).</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <IconPlus /> Ajouter un numéro
        </button>
      </div>

      {toast && <div className={`alert ${toast.ok ? 'alert-ok' : 'alert-error'}`}>{toast.msg}</div>}

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <TableSkeleton cols={4} />
          ) : rows.length === 0 ? (
            <EmptyState label="Liste blanche vide" hint="Ajoutez les numéros officiels à protéger." />
          ) : (
            <table className="tbl">
              <thead>
                <tr>
                  <th>Numéro</th>
                  <th>Organisation</th>
                  <th>Source / justificatif</th>
                  <th>Ajouté le</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-strong mono">
                      <span className="badge badge-low" style={{ marginRight: 8 }}>
                        <IconShieldCheck style={{ width: 12, height: 12 }} />
                      </span>
                      {r.numero}
                    </td>
                    <td className="cell-strong">{r.organisation}</td>
                    <td className="muted">{r.source || '—'}</td>
                    <td className="muted nowrap">{fmtDateTime(r.date_ajout)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={() => setConfirmDel(r)} title="Retirer">
                        <IconTrash />
                      </button>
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

      {showAdd && (
        <AddModal
          onClose={() => setShowAdd(false)}
          onDone={() => { setShowAdd(false); flash('Numéro ajouté à la liste blanche.'); load() }}
          onError={() => flash('Ajout impossible — vérifiez les champs.', false)}
        />
      )}

      {confirmDel && (
        <div className="overlay modal-center" onClick={() => setConfirmDel(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head"><h3>Retirer de la liste blanche ?</h3></div>
            <div className="modal-body muted">
              Le numéro <b className="mono" style={{ color: 'var(--text)' }}>{confirmDel.numero}</b> ({confirmDel.organisation})
              ne sera plus considéré comme officiel.
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" onClick={() => setConfirmDel(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={() => remove(confirmDel.id)}>Retirer</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function AddModal({ onClose, onDone, onError }) {
  const [form, setForm] = useState({ numero: '', organisation: '', source: '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await createListeBlanche(form)
      onDone()
    } catch {
      onError()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay modal-center" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="kpi-icon" style={{ margin: 0, background: 'var(--emerald-50)', color: 'var(--emerald-600)', width: 38, height: 38 }}>
            <IconBuilding style={{ width: 19, height: 19 }} />
          </span>
          <h3>Ajouter un numéro officiel</h3>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Numéro *</label>
            <input className="input mono" value={form.numero} onChange={set('numero')} placeholder="+22890000000" required />
          </div>
          <div className="field">
            <label>Organisation *</label>
            <input className="input" value={form.organisation} onChange={set('organisation')} placeholder="Ecobank Togo" required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Source / justificatif</label>
            <input className="input" value={form.source} onChange={set('source')} placeholder="Site officiel, communiqué…" />
          </div>
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Ajout…' : 'Ajouter'}
          </button>
        </div>
      </form>
    </div>
  )
}
