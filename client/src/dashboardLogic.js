// Streaks, badges and summary stats — pure functions, no I/O.
// Day boundaries use the browser's LOCAL time (server stamps are UTC).

import { filterCurrentSessions } from './gamesList'

function parseCreatedAt(createdAt) {
  const normalized = createdAt.includes('T') ? createdAt : createdAt.replace(' ', 'T')
  return new Date(normalized.endsWith('Z') ? normalized : `${normalized}Z`)
}

function localDay(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDay(createdAt) {
  const date = parseCreatedAt(createdAt)
  if (Number.isNaN(date.getTime())) return String(createdAt).slice(0, 10)
  return localDay(date)
}

function addLocalDays(day, delta) {
  const [year, month, date] = day.split('-').map(Number)
  const shifted = new Date(year, month - 1, date)
  shifted.setDate(shifted.getDate() + delta)
  return localDay(shifted)
}

function playDays(sessions) {
  const days = new Set()
  for (const session of filterCurrentSessions(sessions)) {
    if (typeof session.created_at === 'string') {
      days.add(formatDay(session.created_at))
    }
  }
  return days
}

export function currentStreak(sessions, today = localDay(new Date())) {
  const days = playDays(sessions)
  if (days.size === 0) return 0

  // Streak survives one gap: no play today yet counts from yesterday.
  const anchor = days.has(today) ? today : addLocalDays(today, -1)
  if (!days.has(anchor)) return 0

  let streak = 0
  let day = anchor
  while (days.has(day)) {
    streak += 1
    day = addLocalDays(day, -1)
  }
  return streak
}

// Seven calendar days ending today, oldest first, with local play markers.
export function streakWeek(sessions, today = localDay(new Date())) {
  const days = playDays(sessions)
  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

  return Array.from({ length: 7 }, (_, index) => {
    const day = addLocalDays(today, index - 6)
    const [year, month, date] = day.split('-').map(Number)
    const localDate = new Date(year, month - 1, date)
    return {
      day,
      dayNumber: date,
      weekday: weekdays[localDate.getDay()],
      played: days.has(day),
      isToday: day === today,
    }
  })
}

export const POINTS_PER_GAME = 10

export function totalPoints(sessions) {
  return filterCurrentSessions(sessions).length * POINTS_PER_GAME
}

export function summary(sessions) {
  const known = filterCurrentSessions(sessions)
  const total = known.length
  const avgAccuracy = total
    ? known.reduce((sum, s) => sum + s.accuracy, 0) / total
    : 0
  const bestLevel = total ? Math.max(...known.map((s) => s.best_level)) : 0
  const totalSeconds = known.reduce((sum, s) => sum + s.duration_sec, 0)
  const totalPauses = known.reduce((sum, s) => sum + s.pauses, 0)

  return { total, avgAccuracy, bestLevel, totalSeconds, totalPauses }
}

export function badges(sessions, afterAssessment, today) {
  const known = filterCurrentSessions(sessions)
  const streak = currentStreak(known, today)
  const days = playDays(known).size

  return [
    {
      id: 'first-game',
      label: 'First Step',
      hint: 'Finish 1 game',
      earned: known.length >= 1,
    },
    {
      id: 'days-3',
      label: 'Regular',
      hint: 'Play on 3 days',
      earned: days >= 3,
    },
    {
      id: 'streak-3',
      label: 'On Fire',
      hint: '3-day streak',
      earned: streak >= 3,
    },
    {
      id: 'accuracy-80',
      label: 'Sharp Mind',
      hint: 'Score 80%+ in a game',
      earned: known.some((s) => s.accuracy >= 80),
    },
    {
      id: 'level-3',
      label: 'Level Master',
      hint: 'Reach level 3',
      earned: known.some((s) => s.best_level >= 3),
    },
    {
      id: 'after-test',
      label: 'Full Circle',
      hint: 'Complete the after test',
      earned: Boolean(afterAssessment),
    },
  ]
}

const GAME_LABELS = {
  'calm-math': 'Calm Math Sprint',
  'pattern-recall': 'Pattern Recall',
  'colour-focus': 'Colour Focus',
  'tower-streams': 'Tower Streams',
}

export function labelGame(game) {
  return GAME_LABELS[game] ?? game
}

// First vs latest session per game (oldest first), for the charts.
export function gameComparison(sessions) {
  const byGame = new Map()
  const ordered = [...filterCurrentSessions(sessions)].sort((a, b) => a.id - b.id)

  for (const session of ordered) {
    if (!byGame.has(session.game)) byGame.set(session.game, [])
    byGame.get(session.game).push(session)
  }

  const pick = (session) => ({
    accuracy: session.accuracy,
    bestLevel: session.best_level,
    durationSec: session.duration_sec,
  })

  return Array.from(byGame, ([game, list]) => ({
    game,
    count: list.length,
    first: pick(list[0]),
    latest: pick(list[list.length - 1]),
  }))
}
