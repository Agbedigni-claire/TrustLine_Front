import { useState } from 'react'
import { ThemeProvider } from './lib/theme.jsx'
import { AuthProvider, useAuth, useHashRoute } from './lib/auth.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Signalements from './pages/Signalements.jsx'
import Numeros from './pages/Numeros.jsx'
import ListeBlanche from './pages/ListeBlanche.jsx'
import Messages from './pages/Messages.jsx'
import Logs from './pages/Logs.jsx'
import Categories from './pages/Categories.jsx'
import { EmptyState } from './components/ui.jsx'

// Pages recevant la recherche globale (topbar)
const SEARCHABLE = ['/signalements', '/numeros', '/messages', '/logs']

function Shell() {
  const [route, navigate] = useHashRoute()
  const [search, setSearch] = useState('')
  const base = '/' + (route.split('/')[1] || '')

  const showSearch = SEARCHABLE.includes(base) ? search : undefined

  let page
  switch (base) {
    case '/': page = <Dashboard />; break
    case '/signalements': page = <Signalements search={search} />; break
    case '/numeros': page = <Numeros search={search} />; break
    case '/liste-blanche': page = <ListeBlanche />; break
    case '/messages': page = <Messages search={search} />; break
    case '/logs': page = <Logs search={search} />; break
    case '/categories': page = <Categories />; break
    default: page = <EmptyState label="Page introuvable" hint="Utilisez le menu de gauche." />
  }

  return (
    <Layout route={route} navigate={navigate} search={showSearch} setSearch={setSearch}>
      {page}
    </Layout>
  )
}

function Gate() {
  const { user } = useAuth()
  return user ? <Shell /> : <Login />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </ThemeProvider>
  )
}
