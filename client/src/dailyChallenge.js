// Daily challenge: mood check -> today's suggested game + reason.
// Pure helpers plus tiny localStorage helpers for the once-a-day mood check.

import { formatDay } from './dashboardLogic'
import { isCurrentGame } from './gamesList'

export const MOODS = ['Calm', 'Okay', 'Frustrated']

const MOOD_CHECK_KEY = 'think_calm_mood_check'

const GAME_DETAILS = {
  'colour-focus': {
    id: 'colour-focus',
    name: 'Colour Focus',
    to: '/games/colour-focus',
    skill: 'Flexibility',
  },
  'calm-math': {
    id: 'calm-math',
    name: 'Calm Math Sprint',
    to: '/games/calm-math',
    skill: 'Patience',
  },
  'pattern-recall': {
    id: 'pattern-recall',
    name: 'Mirror Path',
    to: '/games/pattern-recall',
    skill: 'Memory',
  },
}

const MOOD_PICKS = {
  Calm: {
    game: 'colour-focus',
    reason: 'challenge.reason.Calm',
  },
  Okay: {
    game: 'pattern-recall',
    reason: 'challenge.reason.Okay',
  },
  Frustrated: {
    game: 'calm-math',
    reason: 'challenge.reason.Frustrated',
  },
}

const SKILL_PICKS = {
  Focus: {
    game: 'colour-focus',
    reason: 'challenge.reason.Focus',
  },
  Patience: {
    game: 'calm-math',
    reason: 'challenge.reason.Patience',
  },
  Memory: {
    game: 'pattern-recall',
    reason: 'challenge.reason.Memory',
  },
  Flexibility: {
    game: 'colour-focus',
    reason: 'challenge.reason.Focus',
  },
}

export function localToday(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayGameFor(skill, mood) {
  const pick = (mood && MOOD_PICKS[mood]) ||
    SKILL_PICKS[skill] || {
      game: 'colour-focus',
      reason: 'challenge.reason.default',
    }
  const details = GAME_DETAILS[pick.game]
  return { ...details, reason: pick.reason }
}

export function breathingHandoff(game) {
  return { nextGame: game.to, nextGameName: game.name }
}

export function nextGameAfterBreathing(state) {
  if (!state || typeof state.nextGame !== 'string' || !state.nextGame.startsWith('/games/')) {
    return null
  }
  const name =
    typeof state.nextGameName === 'string' && state.nextGameName.trim()
      ? state.nextGameName
      : 'challenge.fallbackGame'
  return { to: state.nextGame, name }
}

export function isDailyChallengeDone(sessions, gameId, today = localToday()) {
  if (!isCurrentGame(gameId) || !Array.isArray(sessions)) return false
  return sessions.some(
    (session) => session.game === gameId && formatDay(session.created_at) === today,
  )
}

export function loadTodayMood() {
  try {
    const saved = JSON.parse(localStorage.getItem(MOOD_CHECK_KEY) || 'null')
    if (saved && saved.day === localToday() && MOODS.includes(saved.mood)) {
      return saved.mood
    }
  } catch {
    // ignore storage errors
  }
  return null
}

export function saveTodayMood(mood) {
  try {
    localStorage.setItem(MOOD_CHECK_KEY, JSON.stringify({ day: localToday(), mood }))
  } catch {
    // ignore storage errors
  }
}
