// Browser-local favorite game IDs for quick access on /home.
// Stored per user id so accounts on the same browser stay isolated.

import { loadUserStorage, removeUserStorage, saveUserStorage } from './userStorage'

const FAV_KEY = 'stillpoint_favorites'

export function loadFavorites() {
  try {
    const raw = loadUserStorage(FAV_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveFavorites(list) {
  saveUserStorage(FAV_KEY, JSON.stringify(list))
  return list
}

export function clearFavorites() {
  removeUserStorage(FAV_KEY)
  return []
}

export function toggleFavorite(current, gameId) {
  const next = current.includes(gameId)
    ? current.filter((id) => id !== gameId)
    : [...current, gameId]
  return saveFavorites(next)
}
