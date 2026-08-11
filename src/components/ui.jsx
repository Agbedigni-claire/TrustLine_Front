// Primitives UI réutilisables
import { RISK, STATUT } from '../lib/format.js'
import { IconInbox } from '../lib/icons.jsx'

export function Badge({ kind, value, children }) {
  if (kind === 'risk') {
    const r = RISK[value] || { label: value || '—', cls: 'badge-gray' }
    return <span className={`badge ${r.cls}`}><span className="dot" />{r.label}</span>
  }
  if (kind === 'statut') {
    const s = STATUT[value] || { label: value || '—', cls: 'badge-gray' }
    return <span className={`badge ${s.cls}`}>{s.label}</span>
  }
  return <span className={`badge badge-gray`}>{children ?? value}</span>
}

export function Spinner({ full }) {
  if (full)
    return (
      <div className="state">
        <div className="spinner" />
        <span>Chargement…</span>
      </div>
    )
  return <div className="spinner" />
}

export function EmptyState({ label = 'Aucune donnée', hint }) {
  return (
    <div className="state">
      <IconInbox />
      <div>
        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{label}</div>
        {hint && <div style={{ fontSize: 13, marginTop: 4 }}>{hint}</div>}
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div style={{ padding: 16 }}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div
              key={c}
              className="skeleton"
              style={{ height: 16, flex: c === 0 ? 2 : 1 }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function Pagination({ page, count, pageSize = 10, onPage }) {
  const totalPages = Math.max(1, Math.ceil((count || 0) / pageSize))
  const from = count === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, count || 0)
  return (
    <div className="pagination">
      <span>
        <b>{from}</b>–<b>{to}</b> sur <b>{count ?? 0}</b>
      </span>
      <span className="grow" />
      <button className="page-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Précédent
      </button>
      <span className="mono" style={{ fontSize: 13 }}>
        {page} / {totalPages}
      </span>
      <button className="page-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Suivant
      </button>
    </div>
  )
}
