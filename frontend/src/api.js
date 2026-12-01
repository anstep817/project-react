export const API = 'http://localhost:8000'

export function money(value) {
  return new Intl.NumberFormat('ru-RU').format(Number(value)) + ' ₽'
}

export function photoUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return API + path
}

async function readJson(res) {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = data.detail
    throw new Error(typeof detail === 'string' ? detail : 'Запрос не прошёл')
  }
  return data
}

export async function getLots() {
  return readJson(await fetch(`${API}/api/lots`))
}

export async function getLot(id) {
  return readJson(await fetch(`${API}/api/lots/${id}`))
}

export async function getLotBids(id) {
  return readJson(await fetch(`${API}/api/lots/${id}/bids`))
}

export async function createLot(body) {
  return readJson(await fetch(`${API}/api/lots`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }))
}

export async function placeBid(lotId, amount, userId) {
  return readJson(await fetch(`${API}/api/lots/${lotId}/bids`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, user_id: userId }),
  }))
}

export async function closeLot(lotId) {
  return readJson(await fetch(`${API}/api/lots/${lotId}/close`, { method: 'POST' }))
}

export async function getUsers() {
  return readJson(await fetch(`${API}/api/users`))
}

export async function getUserBids(userId) {
  return readJson(await fetch(`${API}/api/users/${userId}/bids`))
}

export async function getUserNotifications(userId) {
  return readJson(await fetch(`${API}/api/users/${userId}/notifications`))
}

export async function markRead(userId, noteId) {
  return readJson(await fetch(`${API}/api/users/${userId}/notifications/${noteId}/read`, { method: 'POST' }))
}

export async function uploadPhoto(file) {
  const form = new FormData()
  form.append('file', file)
  return readJson(await fetch(`${API}/api/upload`, { method: 'POST', body: form }))
}

export function lotsStreamUrl() {
  return `${API}/api/lots/stream`
}

export function lotWsUrl(lotId) {
  return `ws://localhost:8000/ws/lots/${lotId}`
}

export function notificationsWsUrl(userId) {
  return `ws://localhost:8000/ws/notifications/${userId}`
}
