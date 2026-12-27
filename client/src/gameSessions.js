import { api, getToken } from './api'

export function saveGameResult(result) {
  return api('/api/game-sessions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(result),
  })
}

export function fetchGameSessions(game) {
  const query = game ? `?game=${encodeURIComponent(game)}` : ''
  return api(`/api/game-sessions${query}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
}
