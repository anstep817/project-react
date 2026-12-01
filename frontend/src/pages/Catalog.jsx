import { useEffect, useState } from 'react'
import LotCard from '../components/LotCard.jsx'
import Ticker from '../components/Ticker.jsx'
import { getLots, lotsStreamUrl } from '../api.js'

export default function Catalog() {
  const [lots, setLots] = useState([])
  const [feed, setFeed] = useState([])
  const [mode, setMode] = useState('all')

  useEffect(() => {
    getLots().then(setLots)
  }, [])

  useEffect(() => {
    let source
    let stop = false

    function open() {
      source = new EventSource(lotsStreamUrl())
      source.onmessage = (event) => {
        const lot = JSON.parse(event.data)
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

  const filtred = lots.filter((lot) => {
    if (mode === 'all') return true
    return lot.status === mode
  })

  return (
    <div className="wrap">
      <Ticker items={feed} />
      <div className="section-head page-head">
        <div>
          <p className="eyebrow">каталог</p>
          <h1>Все лоты</h1>
        </div>
        <div className="filters">
          <button className={mode === 'all' ? 'chip on' : 'chip'} onClick={() => setMode('all')}>Все</button>
          <button className={mode === 'active' ? 'chip on' : 'chip'} onClick={() => setMode('active')}>Идут торги</button>
          <button className={mode === 'closed' ? 'chip on' : 'chip'} onClick={() => setMode('closed')}>Закрытые</button>
        </div>
      </div>
      {filtred.length === 0 && <p className="muted">В этой полке пусто.</p>}
      <div className="grid">
        {filtred.map((lot) => <LotCard key={lot.id} lot={lot} />)}
      </div>
    </div>
  )
}
