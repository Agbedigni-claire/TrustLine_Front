// Graphiques SVG légers, sans dépendance
import { CHART_COLORS } from '../lib/format.js'

// Donut / anneau
export function Donut({ data, size = 160, thickness = 22 }) {
  const total = data.reduce((s, d) => s + (d.value || 0), 0)
  const r = (size - thickness) / 2
  const cx = size / 2
  const c = 2 * Math.PI * r
  let offset = 0

  if (total === 0) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
        <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fontSize="13" fill="var(--text-faint)">
          Aucune donnée
        </text>
      </svg>
    )
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
      <g transform={`rotate(-90 ${cx} ${cx})`}>
        {data.map((d, i) => {
          const frac = d.value / total
          const dash = frac * c
          const seg = (
            <circle
              key={i}
              cx={cx}
              cy={cx}
              r={r}
              fill="none"
              stroke={d.color || CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={thickness}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              style={{ transition: 'stroke-dasharray .6s ease' }}
            />
          )
          offset += dash
          return seg
        })}
      </g>
      <text x="50%" y="46%" textAnchor="middle" fontSize="26" fontWeight="800" fill="var(--text)">
        {total}
      </text>
      <text x="50%" y="60%" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
        total
      </text>
    </svg>
  )
}

// Anneau de score 0-100
export function ScoreRing({ score = 0, color = 'var(--emerald-500)', size = 120 }) {
  const thickness = 12
  const r = (size - thickness) / 2
  const cx = size / 2
  const c = 2 * Math.PI * r
  const dash = (Math.min(100, Math.max(0, score)) / 100) * c
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={thickness} />
        <g transform={`rotate(-90 ${cx} ${cx})`}>
          <circle
            cx={cx}
            cy={cx}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeDasharray={`${dash} ${c - dash}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray .7s ease' }}
          />
        </g>
      </svg>
      <div className="val">
        <b>{score}</b>
        <small>/ 100</small>
      </div>
    </div>
  )
}

// Barres horizontales
export function BarList({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value || 0))
  return (
    <div>
      {data.map((d, i) => (
        <div className="bar-row" key={i}>
          <span className="bl" title={d.label}>{d.label}</span>
          <span className="bar-track">
            <span
              className="bar-fill"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: d.color || CHART_COLORS[i % CHART_COLORS.length],
              }}
            />
          </span>
          <span className="bv">{d.value}</span>
        </div>
      ))}
    </div>
  )
}

export function Legend({ data }) {
  const total = data.reduce((s, d) => s + (d.value || 0), 0)
  return (
    <div className="chart-legend">
      {data.map((d, i) => (
        <div className="legend-row" key={i}>
          <span className="sw" style={{ background: d.color || CHART_COLORS[i % CHART_COLORS.length] }} />
          <span>{d.label}</span>
          <span className="lv">
            {d.value}
            <span className="faint" style={{ fontWeight: 400, marginLeft: 6 }}>
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </span>
        </div>
      ))}
    </div>
  )
}
