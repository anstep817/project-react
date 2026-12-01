import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUserBids, getUserNotifications, markRead, money } from '../api.js'

export default function Profile({ user, signal }) {
  const [bids, setBids] = useState([])
  const [notes, setNotes] = useState([])

  useEffect(() => {
    if (!user) return
    getUserBids(user.id).then(setBids).catch(() => setBids([]))
    getUserNotifications(user.id).then(setNotes).catch(() => setNotes([]))
  }, [user, signal])

  async function onRead(id) {
    await markRead(user.id, id)
    setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, is_read: true } : note)))
  }

  if (!user) return <div className="wrap"><p className="muted">Загружаем профиль...</p></div>

  return (
    <div className="wrap">
      <p className="eyebrow">кабинет</p>
      <h1 className="page-title">{user.name}</h1>
      <p className="lead slim">{user.email}{user.is_admin ? ' · распорядитель торгов' : ''}</p>

      <div className="split">
        <section className="panel">
          <h2>Мои ставки</h2>
          {bids.length === 0 && <p className="muted">Вы ещё не поднимали цену.</p>}
          <ul className="rows">
            {bids.map((bid) => (
              <li key={bid.id}>
                <Link to={`/lots/${bid.lot_id}`}>{bid.lot_title}</Link>
                <b>{money(bid.amount)}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>Личные уведомления</h2>
          {notes.length === 0 && <p className="muted">Пока ничего личного.</p>}
          <ul className="notes">
            {notes.map((note) => (
              <li key={note.id} className={note.is_read ? 'read' : ''}>
                <p>{note.text}</p>
                {!note.is_read && (
                  <button type="button" onClick={() => onRead(note.id)}>прочитано</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
