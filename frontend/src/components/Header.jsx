import { NavLink } from 'react-router-dom'

export default function Header({ users, currentUserId, onChangeUser }) {
  return (
    <div className="topbar-wrap">
      <header className="topbar">
        <NavLink to="/" className="logo" end>
          <span className="logo-mark" />
          <b>LiveBid</b>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end>Главная</NavLink>
          <NavLink to="/lots" end>Лоты</NavLink>
          <NavLink to="/profile">Профиль</NavLink>
          <NavLink to="/admin">Админка</NavLink>
        </nav>
        <label className="who">
          <select value={currentUserId} onChange={(e) => onChangeUser(Number(e.target.value))}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
      </header>
    </div>
  )
}
