import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { closeLot, createLot, getLots, money, uploadPhoto } from '../api.js'

export default function Admin({ user }) {
  const [lots, setLots] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getLots().then(setLots).catch(() => setLots([]))
  }, [])

  async function onCreate(e) {
    e.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      let photo = null
      if (file) {
        const uploaded = await uploadPhoto(file)
        photo = uploaded.url
      }
      const lot = await createLot({
        title,
        description,
        start_price: Number(price),
        creator_id: user.id,
        photo,
      })
      setLots((prev) => [lot, ...prev])
      setTitle('')
      setDescription('')
      setPrice('')
      setFile(null)
      setMessage('Лот выставлен и ушёл в ленту')
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  async function onClose(id) {
    setError('')
    try {
      const res = await closeLot(id)
      setLots((prev) => prev.map((lot) => (lot.id === id ? res.lot : lot)))
    } catch (err) {
      setError(err.message)
    }
  }

  if (!user) return <div className="wrap"><p className="muted">Загрузка...</p></div>

  if (!user.is_admin) {
    return (
      <div className="wrap narrow">
        <p className="eyebrow">служебная</p>
        <h1 className="page-title">Админка закрыта</h1>
        <p className="lead">Создавать лоты и завершать торги может только распорядитель. Сейчас вы вошли как {user.name}.</p>
      </div>
    )
  }

  return (
    <div className="wrap">
      <p className="eyebrow">служебная</p>
      <h1 className="page-title">Админка</h1>
      <div className="split admin-split">
        <form className="panel form" onSubmit={onCreate}>
          <h2>Новый лот</h2>
          <label>
            Название
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Описание
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} required />
          </label>
          <label>
            Начальная цена
            <input type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </label>
          <label className="file">
            Фото
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
            <small>{file ? file.name : 'Pillow сожмёт картинку до 960px'}</small>
          </label>
          {message && <p className="ok-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Выставляем...' : 'Создать лот'}</button>
        </form>

        <section className="panel">
          <h2>Закрыть аукцион</h2>
          <ul className="rows admin-rows">
            {lots.map((lot) => (
              <li key={lot.id}>
                <div>
                  <Link to={`/lots/${lot.id}`}>{lot.title}</Link>
                  <small>{money(lot.current_price)} · {lot.status === 'active' ? 'открыт' : 'закрыт'}</small>
                </div>
                {lot.status === 'active' && (
                  <button type="button" onClick={() => onClose(lot.id)}>Закрыть</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
