// Per-user browser storage helpers.
// User-specific data is keyed by the id in the current auth token so a new
// account never inherits a previous account's browser data.

const TOKEN_KEY = 'think_calm_token'

// Old unscoped keys used before per-user storage. They are ignored going forward.
export const USER_STORAGE_BASES = [
  'stillpoint_favorites',
  'think_calm_mood_check',
  'think_calm_guided_session',
  'think_calm_reminders',
  'towerStreams.v4',
]

export function getCurrentUserId() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return null
    const payloadPart = token.split('.')[1]
    if (!payloadPart) return null
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const payload = JSON.parse(atob(padded))
    return payload?.userId != null ? String(payload.userId) : null
  } catch {
    return null
  }
}

export function userStorageKey(base) {
  const userId = getCurrentUserId()
  return userId ? `${base}:${userId}` : null
}

export function loadUserStorage(base) {
  const key = userStorageKey(base)
  if (!key) return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function saveUserStorage(base, value) {
  const key = userStorageKey(base)
  if (!key) return false
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeUserStorage(base) {
  const key = userStorageKey(base)
  if (!key) return false
  try {
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function migrateLegacyUserStorage() {
  const userId = getCurrentUserId()
  for (const base of USER_STORAGE_BASES) {
    try {
      const legacy = localStorage.getItem(base)
      if (legacy === null) continue
      if (userId) {
        const scopedKey = `${base}:${userId}`
        if (localStorage.getItem(scopedKey) === null) {
          localStorage.setItem(scopedKey, legacy)
        }
      }
      localStorage.removeItem(base)
    } catch {
      // ignore storage errors
    }
  }
}

export function clearLegacyUserStorage() {
  for (const base of USER_STORAGE_BASES) {
    try {
      localStorage.removeItem(base)
    } catch {
      // ignore storage errors
    }
  }
}
