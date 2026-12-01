import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LotCard from '../components/LotCard.jsx'
import Ticker from '../components/Ticker.jsx'
import { getLots, lotsStreamUrl, money, photoUrl } from '../api.js'

function lotWord(count) {
  if (count === 1) return 'лот'
  return 'лота'
}

export default function Home() {
  const [lots, setLots] = useState([])
  const [feed, setFeed] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    getLots().then(setLots).catch(() => setError('Не удалось связаться с сервером'))
  }, [])

  useEffect(() => {
    let source
    let stop = false

    function open() {
      source = new EventSource(lotsStreamUrl())
      source.onmessage = (event) => {
        const lot = JSON.parse(event.data)
        console.log('пришёл лот', lot.title)
        setFeed((prev) => [lot.title, ...prev].slice(0, 6))
        setLots((prev) => (prev.some((item) => item.id === lot.id) ? prev : [lot, ...prev]))
      }
      source.onerror = () => {
        source.close()
        if (!stop) setTimeout(open, 1500)
      }
    }

    open()
    return () => {
      stop = true
      if (source) source.close()
    }
  }, [])

  const active = lots.filter((lot) => lot.status === 'active')
  const featured = active[0]
  const rest = active.slice(1, 4)

  return (
    <div className="wrap">
      <Ticker items={feed} />
      <section className="hero">
        <div>
          <p className="eyebrow">торги открыты</p>
          <h1>Цена меняется сразу у всех в зале</h1>
          <p className="lead">
            Откройте лот в двух вкладках, поднимите ставку — вторая увидит новую сумму без перезагрузки.
            Свежие лоты приходят в ленту сами.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/lots">Смотреть зал</Link>
            <span className="hero-count">{active.length} {lotWord(active.length)} на линии</span>
          </div>
          {error && <p className="error-text">{error}</p>}
        </div>
        {featured && (
          <Link to={`/lots/${featured.id}`} className="hero-lot">
            <div className="hero-photo">
              {featured.photo ? (
                <img src={photoUrl(featured.photo)} alt={featured.title} />
              ) : (
                <div className="card-empty">без фото</div>
              )}
            </div>
            <div className="hero-meta">
              <span>свежий лот</span>
              <strong>{featured.title}</strong>
              <em>{money(featured.current_price)}</em>
            </div>
          </Link>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Сейчас на торгах</h2>
          <Link to="/lots">все лоты</Link>
        </div>
        <div className="grid">
          {rest.map((lot) => <LotCard key={lot.id} lot={lot} />)}
        </div>
      </section>
    </div>
  )
}
