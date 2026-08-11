// Helpers de présentation partagés

export const RISK = {
  faible: { label: 'Faible', cls: 'badge-low', color: 'var(--risk-low)' },
  suspect: { label: 'Suspect', cls: 'badge-mid', color: 'var(--risk-mid)' },
  eleve: { label: 'Élevé', cls: 'badge-high', color: 'var(--risk-high)' },
}

export const STATUT = {
  en_attente: { label: 'En attente', cls: 'badge-mid' },
  valide: { label: 'Validé', cls: 'badge-low' },
  conteste: { label: 'Contesté', cls: 'badge-info' },
  rejete: { label: 'Rejeté', cls: 'badge-gray' },
}

export const TYPE_CIBLE = {
  numero: 'Numéro',
  sms: 'SMS',
  lien: 'Lien',
  site: 'Site',
  message: 'Message',
}

export const CATEGORIES = {
  fraude_financiere: 'Fraude financière',
  phishing: 'Phishing',
  faux_concours: 'Faux concours',
  faux_recrutement: 'Faux recrutement',
  usurpation_identite: "Usurpation d'identité",
  demande_otp_pin: 'Demande OTP / PIN',
  autre: 'Autre',
}

export function fmtDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fmtDateTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d)) return '—'
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeAgo(iso) {
  if (!iso) return '—'
  const diff = (Date.now() - new Date(iso)) / 1000
  if (diff < 60) return "à l'instant"
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`
  if (diff < 604800) return `il y a ${Math.floor(diff / 86400)} j`
  return fmtDate(iso)
}

export function fmtNum(n) {
  if (n === null || n === undefined) return '—'
  return Number(n).toLocaleString('fr-FR')
}

export function riskFromScore(score) {
  if (score >= 70) return 'eleve'
  if (score >= 40) return 'suspect'
  return 'faible'
}

// Palette pour graphiques (dérivée du logo)
export const CHART_COLORS = [
  '#1b2a4a',
  '#2ecc71',
  '#e8971a',
  '#2f7de1',
  '#e5484d',
  '#8b5cf6',
  '#14b8a6',
]
