import { Link } from 'react-router-dom'
import { money, photoUrl } from '../api.js'

export default function LotCard({ lot }) {
  const open = lot.status === 'active'
  return (
    <Link to={`/lots/${lot.id}`} className="card">
      <div className="card-photo">
        {lot.photo ? <img src={photoUrl(lot.photo)} alt={lot.title} /> : <div className="card-empty">без фото</div>}
        <span className={open ? 'badge' : 'badge off'}>{open ? 'идёт торг' : 'закрыт'}</span>
      </div>
      <div className="card-body">
        <p className="card-id">лот {String(lot.id).padStart(2, '0')}</p>
        <h3>{lot.title}</h3>
        <p className="card-text">{lot.description}</p>
        <div className="card-price">
          <span>{open ? 'сейчас' : 'финал'}</span>
          <b>{money(lot.current_price)}</b>
        </div>
      </div>
    </Link>
  )
}
