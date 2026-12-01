import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Admin from './pages/Admin.jsx'
import Catalog from './pages/Catalog.jsx'
import Home from './pages/Home.jsx'
import LotPage from './pages/LotPage.jsx'
import Profile from './pages/Profile.jsx'
import { getUsers, notificationsWsUrl } from './api.js'

export default function App() {
  const [users, setUsers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(2)
  const [toast, setToast] = useState('')
  const [signal, setSignal] = useState(0)

  useEffect(() => {
    getUsers().then(setUsers).catch(() => setUsers([]))
  }, [])

  useEffect(() => {
    const ws = new WebSocket(notificationsWsUrl(currentUserId))
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      setToast(data.text || 'Новое уведомление')
      setSignal((value) => value + 1)
      setTimeout(() => setToast(''), 6500)
    }
    return () => ws.close()
  }, [currentUserId])

  const location = useLocation()
  const currentUser = users.find((user) => user.id === Number(currentUserId))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="app">
      <div className="liquid" aria-hidden="true">
        <span className="blob a" />
        <span className="blob b" />
        <span className="blob c" />
      </div>
      <Header
        users={users}
        currentUserId={currentUserId}
        onChangeUser={setCurrentUserId}
      />
      {toast && <div className="toast">{toast}</div>}
      <main>
        <div key={location.pathname} className="page-swap">
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/lots" element={<Catalog />} />
            <Route path="/lots/:id" element={<LotPage currentUser={currentUser} />} />
            <Route path="/profile" element={<Profile user={currentUser} signal={signal} />} />
            <Route path="/admin" element={<Admin user={currentUser} />} />
          </Routes>
        </div>
      </main>
      <footer className="footer">
        <span>LiveBid</span>
        <span>ставки видны всем, кто смотрит лот</span>
      </footer>
    </div>
  )
}
