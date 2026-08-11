import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { tokens, currentUser, login as apiLogin, logout as apiLogout } from './api.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (tokens.access ? currentUser.get() : null))

  useEffect(() => {
    const onLogout = () => setUser(null)
    window.addEventListener('tl:logout', onLogout)
    return () => window.removeEventListener('tl:logout', onLogout)
  }, [])

  const login = useCallback(async (username, password) => {
    await apiLogin(username, password)
    setUser({ username })
  }, [])

  const logout = useCallback(() => {
    apiLogout()
    setUser(null)
  }, [])

  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)

// --- Mini routeur basé sur le hash (#/route) ---
export function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const onChange = () => setRoute(window.location.hash.slice(1) || '/')
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const navigate = useCallback((to) => {
    window.location.hash = to
  }, [])
  return [route, navigate]
}
