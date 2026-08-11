import { useState } from 'react'
import logo from '../assets/logo.png'
import { useAuth } from '../lib/auth.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { IconUser, IconLock, IconAlert } from '../lib/icons.jsx'

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(username.trim(), password)
    } catch (err) {
      setError(
        err.status === 401
          ? 'Identifiants incorrects. Vérifiez votre nom d’utilisateur et mot de passe.'
          : 'Connexion impossible. Réessayez dans un instant.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-theme-toggle">
        <ThemeToggle />
      </div>
      <div className="login-hero">
        <div className="brand-lockup">
          <span className="login-logo">
            <img src={logo} alt="TrustLine" />
          </span>
        </div>
        <div>
          <h2>
            Protégez le Togo contre les <span>arnaques numériques</span>.
          </h2>
          <p className="tagline">
            Console d’administration Trustline — modérez les signalements communautaires,
            suivez la réputation des numéros et pilotez la détection multicanal.
          </p>
        </div>
        <div className="login-badges">
          <span className="login-badge">Connecter</span>
          <span className="login-badge">Protéger</span>
          <span className="login-badge">Assurer</span>
        </div>
      </div>

      <div className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <h1>Connexion</h1>
          <p>Accédez au back-office administrateur.</p>

          {error && (
            <div className="alert alert-error" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <IconAlert style={{ width: 18, height: 18, flexShrink: 0 }} />
              {error}
            </div>
          )}

          <div className="field">
            <label>Nom d’utilisateur</label>
            <div style={{ position: 'relative' }}>
              <IconUser style={fieldIcon} />
              <input
                className="input"
                style={{ paddingLeft: 40 }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Mot de passe</label>
            <div style={{ position: 'relative' }}>
              <IconLock style={fieldIcon} />
              <input
                className="input"
                style={{ paddingLeft: 40 }}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>

          <p className="faint" style={{ fontSize: 12.5, marginTop: 18, textAlign: 'center' }}>
            Authentification sécurisée par JWT · Trustline API v1.0
          </p>
        </form>
      </div>
    </div>
  )
}

const fieldIcon = {
  position: 'absolute',
  left: 13,
  top: '50%',
  transform: 'translateY(-50%)',
  width: 17,
  height: 17,
  color: 'var(--text-faint)',
}
