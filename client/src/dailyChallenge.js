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
    skill: 'Focus',
  },
  'calm-math': {
    id: 'calm-math',
    name: 'Calm Math Sprint',
    to: '/games/calm-math',
    skill: 'Patience',
  },
  'pattern-recall': {
    id: 'pattern-recall',
    name: 'Pattern Recall',
    to: '/games/pattern-recall',
    skill: 'Memory',
  },
}

const MOOD_PICKS = {
  Calm: {
    game: 'colour-focus',
    reason: 'You feel calm — a steady mind is a good time to sharpen your focus with Colour Focus.',
  },
  Okay: {
    game: 'pattern-recall',
    reason:
      'Feeling okay? A short memory warm-up with Pattern Recall can gently lift your concentration.',
  },
  Frustrated: {
    game: 'calm-math',
    reason:
      'Feeling frustrated? Calm Math Sprint gives you simple, steady sums to settle into a slower rhythm.',
  },
}

const SKILL_PICKS = {
  Focus: {
    game: 'colour-focus',
    reason: 'Colour Focus trains Focus, the skill you chose.',
  },
  Patience: {
    game: 'calm-math',
    reason: 'Calm Math Sprint trains Patience, the skill you chose.',
  },
  Memory: {
    game: 'pattern-recall',
    reason: 'Pattern Recall trains Memory, the skill you chose.',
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
      reason: 'A short focus game is a gentle way to begin today.',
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
      : 'your game'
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
