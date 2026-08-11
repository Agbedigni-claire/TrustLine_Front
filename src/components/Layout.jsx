import { useState } from 'react'
import logo from '../assets/logo.png'
import { useAuth } from '../lib/auth.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import {
  IconDashboard, IconFlag, IconPhone, IconShieldCheck, IconMessage,
  IconActivity, IconTag, IconSearch, IconLogout, IconMenu, IconClose,
} from '../lib/icons.jsx'

const NAV = [
  { section: 'Pilotage' },
  { path: '/', label: 'Tableau de bord', icon: IconDashboard },
  { section: 'Modération' },
  { path: '/signalements', label: 'Signalements', icon: IconFlag },
  { path: '/numeros', label: 'Numéros suivis', icon: IconPhone },
  { path: '/liste-blanche', label: 'Liste blanche', icon: IconShieldCheck },
  { section: 'Analyses' },
  { path: '/messages', label: 'Messages', icon: IconMessage },
  { path: '/logs', label: "Logs d'analyse", icon: IconActivity },
  { path: '/categories', label: 'Catégories', icon: IconTag },
]

const TITLES = {
  '/': 'Tableau de bord',
  '/signalements': 'Signalements',
  '/numeros': 'Numéros suivis',
  '/liste-blanche': 'Liste blanche',
  '/messages': 'Messages analysés',
  '/logs': "Logs d'analyse",
  '/categories': "Catégories d'arnaque",
}

export default function Layout({ route, navigate, search, setSearch, children }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('tl_sidebar_collapsed') === '1'
  )
  const base = '/' + (route.split('/')[1] || '')
  const initials = (user?.username || 'AD').slice(0, 2).toUpperCase()

  const go = (path) => {
    navigate(path)
    setOpen(false)
  }

  const toggleSidebar = () => {
    // Mobile : ouvre/ferme le tiroir. Desktop : replie/déplie le rail.
    if (window.innerWidth <= 900) {
      setOpen((o) => !o)
    } else {
      setCollapsed((c) => {
        localStorage.setItem('tl_sidebar_collapsed', c ? '0' : '1')
        return !c
      })
    }
  }

  return (
    <div className="app-shell">
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <img src={logo} alt="TrustLine" />
          </div>
          <div className="sidebar-mark" aria-label="TrustLine">TL</div>
        </div>
        <nav className="nav">
          {NAV.map((item, i) =>
            item.section ? (
              <div className="nav-label" key={i}>{item.section}</div>
            ) : (
              <button
                key={item.path}
                className={`nav-item ${base === item.path ? 'active' : ''}`}
                onClick={() => go(item.path)}
                title={collapsed ? item.label : undefined}
              >
                <item.icon />
                <span className="nav-text">{item.label}</span>
              </button>
            )
          )}
        </nav>
        <div className="sidebar-foot">
          <button className="nav-item" onClick={logout} title={collapsed ? 'Déconnexion' : undefined}>
            <IconLogout />
            <span className="nav-text">Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="burger" onClick={toggleSidebar} aria-label="Basculer le menu">
            {open ? <IconClose /> : <IconMenu />}
          </button>
          <div>
            <div className="crumb">TRUSTLINE / BACK-OFFICE</div>
            <h1>{TITLES[base] || 'Back-office'}</h1>
          </div>
          {typeof search === 'string' && (
            <div className="searchbox">
              <IconSearch />
              <input
                placeholder="Rechercher…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
          <ThemeToggle className={typeof search === 'string' ? '' : 'ml-auto'} />
          <div className="avatar" title={user?.username}>{initials}</div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}
