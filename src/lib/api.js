// ============================================================
// Client API Trustline — fetch avec JWT + refresh automatique
// ============================================================

// En dev, le proxy Vite renvoie /api -> http://83.229.82.74:8000
// En prod, définir VITE_API_BASE (ex. "https://api.trustline.tg").
const BASE = import.meta.env.VITE_API_BASE || ''

const ACCESS_KEY = 'tl_access'
const REFRESH_KEY = 'tl_refresh'
const USER_KEY = 'tl_user'

export const tokens = {
  get access() {
    return localStorage.getItem(ACCESS_KEY)
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY)
  },
  set({ access, refresh }) {
    if (access) localStorage.setItem(ACCESS_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

export const currentUser = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY)) || null
    } catch {
      return null
    }
  },
  set(u) {
    localStorage.setItem(USER_KEY, JSON.stringify(u))
  },
}

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.detail || data?.message || `Erreur ${status}`)
    this.status = status
    this.data = data
  }
}

async function parse(res) {
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  if (ct.includes('text/csv')) return res.blob()
  return res.text()
}

async function refreshAccess() {
  const refresh = tokens.refresh
  if (!refresh) return false
  const res = await fetch(`${BASE}/api/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!res.ok) return false
  const data = await res.json()
  tokens.set({ access: data.access })
  return true
}

async function request(path, { method = 'GET', body, auth = true, raw = false, retry = true } = {}) {
  const headers = {}
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (auth && tokens.access) headers['Authorization'] = `Bearer ${tokens.access}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  })

  // Access expiré -> tentative de refresh puis rejeu
  if (res.status === 401 && auth && retry && tokens.refresh) {
    const ok = await refreshAccess()
    if (ok) return request(path, { method, body, auth, raw, retry: false })
    tokens.clear()
    window.dispatchEvent(new Event('tl:logout'))
  }

  if (!res.ok) {
    const data = await parse(res).catch(() => null)
    throw new ApiError(res.status, data)
  }

  if (raw) return res
  if (res.status === 204) return null
  return parse(res)
}

function qs(params = {}) {
  const usp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') usp.append(k, v)
  })
  const s = usp.toString()
  return s ? `?${s}` : ''
}

// ---------------- Auth ----------------
export async function login(username, password) {
  const data = await request('/api/token/', {
    method: 'POST',
    body: { username, password },
    auth: false,
  })
  tokens.set({ access: data.access, refresh: data.refresh })
  currentUser.set({ username })
  return data
}

export function logout() {
  tokens.clear()
}

// ---------------- Dashboard ----------------
export const getStats = () => request('/api/stats/')
export const getHealth = () => request('/api/health/', { auth: false })

// ---------------- Signalements ----------------
export const listSignalements = (p) => request(`/api/admin/signalements/${qs(p)}`)
export const getSignalement = (id) => request(`/api/admin/signalements/${id}/`)
export const modererSignalement = (id, action) =>
  request(`/api/admin/signalements/${id}/moderer/`, { method: 'POST', body: { action } })
export const modererLot = (ids, action) =>
  request('/api/admin/signalements/moderer-lot/', { method: 'POST', body: { ids, action } })
export const exportSignalementsCsv = () =>
  request('/api/admin/signalements/export/', { raw: true })

// ---------------- Numéros ----------------
export const listNumeros = (p) => request(`/api/admin/numeros/${qs(p)}`)
export const getNumero = (id) => request(`/api/admin/numeros/${id}/`)
export const numeroToWhitelist = (id) =>
  request(`/api/admin/numeros/${id}/liste-blanche/`, { method: 'POST' })
export const numeroSignalements = (id, p) =>
  request(`/api/admin/numeros/${id}/signalements/${qs(p)}`)

// ---------------- Liste blanche ----------------
export const listListeBlanche = (p) => request(`/api/admin/liste-blanche/${qs(p)}`)
export const createListeBlanche = (body) =>
  request('/api/admin/liste-blanche/', { method: 'POST', body })
export const deleteListeBlanche = (id) =>
  request(`/api/admin/liste-blanche/${id}/`, { method: 'DELETE' })

// ---------------- Messages ----------------
export const listMessages = (p) => request(`/api/admin/messages/${qs(p)}`)
export const getMessage = (id) => request(`/api/admin/messages/${id}/`)

// ---------------- Logs ----------------
export const listLogs = (p) => request(`/api/admin/logs/${qs(p)}`)
export const getLog = (id) => request(`/api/admin/logs/${id}/`)

// ---------------- Catégories ----------------
export const listCategories = () => request('/api/admin/categories/')
