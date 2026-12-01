import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { closeLot, getLot, getLotBids, lotWsUrl, money, photoUrl, placeBid } from '../api.js'

export default function LotPage({ currentUser }) {
  const { id } = useParams()
  const [lot, setLot] = useState(null)
  const [events, setEvents] = useState([])
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [pulse, setPulse] = useState(false)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    setMissing(false)
    getLot(id).then(setLot).catch(() => setMissing(true))
    getLotBids(id).then(setEvents).catch(() => setEvents([]))
  }, [id])

  useEffect(() => {
    const ws = new WebSocket(lotWsUrl(id))
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.lot) setLot(data.lot)
      if (data.type === 'bid' && data.bid) {
        setEvents((prev) => (prev.some((item) => item.id === data.bid.id) ? prev : [data.bid, ...prev]))
      }
    }
    return () => ws.close()
  }, [id])

  useEffect(() => {
    if (!lot) return
    setPulse(true)
    const timer = setTimeout(() => setPulse(false), 500)
    return () => clearTimeout(timer)
  }, [lot?.current_price])

  async function onBid(e) {
    e.preventDefault()
    if (!currentUser) return
    setError('')
    setBusy(true)
    try {
      await placeBid(id, Number(amount), currentUser.id)
      setAmount('')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function onClose() {
    setError('')
    try {
      const res = await closeLot(id)
      setLot(res.lot)
    } catch (err) {
      setError(err.message)
    }
  }

  if (missing) {
    return (
      <div className="wrap">
        <p className="muted">Такого лота нет.</p>
        <Link to="/lots">Вернуться в зал</Link>
      </div>
    )
  }

  if (!lot) return <div className="wrap"><p className="muted">Открываем лот...</p></div>

  const open = lot.status === 'active'

  return (
    <div className="wrap lot-layout">
      <div className="lot-photo">
        {lot.photo ? <img src={photoUrl(lot.photo)} alt={lot.title} /> : <div className="card-empty big">без фото</div>}
      </div>
      <div className="lot-panel">
        <Link className="back" to="/lots">все лоты</Link>
        <p className="card-id">лот {String(lot.id).padStart(2, '0')}</p>
        <h1>{lot.title}</h1>
        <p className="lot-desc">{lot.description}</p>
        <div className="price-plate">
          <div>
            <span>{open ? 'текущая цена' : 'итоговая цена'}</span>
            <strong className={pulse ? 'pop' : ''}>{money(lot.current_price)}</strong>
          </div>
          <div className="price-side">
            <span>старт {money(lot.start_price)}</span>
            <em className={open ? 'badge' : 'badge off'}>{open ? 'идёт торг' : 'закрыт'}</em>
          </div>
        </div>
        <p className="leader">
          {lot.leader_name ? `лидирует ${lot.leader_name}` : 'ставок ещё не было'}
        </p>

        {open ? (
          <form className="bid-row" onSubmit={onBid}>
            <input
              type="number"
              min={Number(lot.current_price) + 1}
              step="1"
              placeholder={`выше ${lot.current_price}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <button className="btn" type="submit" disabled={busy || !currentUser}>
              {busy ? 'Принимаем...' : 'Сделать ставку'}
            </button>
          </form>
        ) : (
          <p className="closed-note">Аукцион завершён</p>
        )}
        {error && <p className="error-text">{error}</p>}

        {currentUser?.is_admin && open && (
          <button className="btn ghost" type="button" onClick={onClose}>Закрыть аукцион</button>
        )}

        <div className="history">
          <h2>Ход торгов</h2>
          {events.length === 0 && <p className="muted">Пока тихо.</p>}
          <ul>
            {events.map((bid, index) => (
              <li key={index}>
                <span>{bid.user_name || 'Участник'}</span>
                <b>{money(bid.amount)}</b>
                <time>{String(bid.created_at || '').slice(11, 16)}</time>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
