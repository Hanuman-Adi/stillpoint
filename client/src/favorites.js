// Browser-local favorite game IDs for quick access on /home.

const FAV_KEY = 'stillpoint_favorites'

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveFavorites(list) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
  return list
}

export function toggleFavorite(current, gameId) {
  const next = current.includes(gameId)
    ? current.filter((id) => id !== gameId)
    : [...current, gameId]
  return saveFavorites(next)
}
