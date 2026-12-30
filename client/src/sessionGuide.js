// Guided "Today's session" helpers: step state, score comparison, tips and missions.
// Small, pure, and stored in localStorage only — no database changes.

import { formatDay } from './dashboardLogic'
import { localToday } from './dailyChallenge'
import { filterCurrentSessions } from './gamesList'
import { loadUserStorage, saveUserStorage } from './userStorage'

export const GUIDE_STEPS = ['Mood', 'Breathe', 'Play', 'Reflect', 'Summary']

const GUIDE_KEY = 'think_calm_guided_session'
const EMPTY_GUIDE = {
  breathingDone: false,
  breathingSkipped: false,
  reflectionDone: false,
  done: false,
}

const GAME_TIPS = {
  'colour-focus': 'guide.tip.colour-focus',
  'calm-math': 'guide.tip.calm-math',
  'pattern-recall': 'guide.tip.pattern-recall',
  'tower-streams': 'guide.tip.tower-streams',
}

const SKILL_TIPS = {
  Focus: 'guide.tip.Focus',
  Patience: 'guide.tip.Patience',
  Memory: 'guide.tip.Memory',
}

const SKILL_MISSIONS = {
  Focus: 'guide.mission.Focus',
  Patience: 'guide.mission.Patience',
  Memory: 'guide.mission.Memory',
}

export function loadGuide(today = localToday()) {
  try {
    const saved = JSON.parse(loadUserStorage(GUIDE_KEY) || 'null')
    if (saved && saved.day === today) {
      return { ...EMPTY_GUIDE, ...saved, day: today }
    }
  } catch {
    // ignore storage errors
  }
  return { ...EMPTY_GUIDE, day: today }
}

export function saveGuide(guide, today = localToday()) {
  saveUserStorage(GUIDE_KEY, JSON.stringify({ ...guide, day: today }))
}

export function guideStep({ mood, guide, todaySession }) {
  if (!mood) return 1
  if (!guide?.breathingDone) return 2
  if (!todaySession) return 3
  if (!guide?.reflectionDone && !todaySession.mood) return 4
  return 5
}

function orderedSessions(sessions) {
  if (!Array.isArray(sessions)) return []
  return filterCurrentSessions(sessions)
    .map((session, index) => ({ session, index }))
    .sort((a, b) => {
      const idDiff = Number(b.session.id ?? 0) - Number(a.session.id ?? 0)
      return idDiff !== 0 ? idDiff : a.index - b.index
    })
    .map((item) => item.session)
}

export function todaySessionForGame(sessions, gameId, today = localToday()) {
  return (
    orderedSessions(sessions).find(
      (session) => session.game === gameId && formatDay(session.created_at) === today,
    ) ?? null
  )
}

export function previousSessionForGame(sessions, gameId, current) {
  if (!current) return null
  const ordered = orderedSessions(sessions)
  const index = ordered.indexOf(current)
  const rest = index >= 0 ? ordered.slice(index + 1) : ordered.filter((s) => s !== current)
  return rest.find((session) => session.game === gameId) ?? null
}

export function scoreSummary(todaySession, previousSession) {
  const today = Math.round(Number(todaySession?.accuracy ?? 0))

  if (!previousSession) {
    return {
      direction: 'first',
      today,
      previous: null,
      delta: 0,
      messageKey: 'guide.score.first',
      messageParams: { today },
    }
  }

  const previous = Math.round(Number(previousSession.accuracy ?? 0))
  const delta = today - previous

  if (delta > 0) {
    return {
      direction: 'up',
      today,
      previous,
      delta,
      messageKey: delta === 1 ? 'guide.score.up.one' : 'guide.score.up.many',
      messageParams: { delta, previous, today },
    }
  }

  if (delta < 0) {
    const drop = Math.abs(delta)
    return {
      direction: 'down',
      today,
      previous,
      delta,
      messageKey: drop === 1 ? 'guide.score.down.one' : 'guide.score.down.many',
      messageParams: { delta: drop, previous, today },
    }
  }

  return {
    direction: 'same',
    today,
    previous,
    delta: 0,
    messageKey: 'guide.score.same',
    messageParams: { today },
  }
}

export function tipForGame(gameId, skill) {
  return GAME_TIPS[gameId] ?? SKILL_TIPS[skill] ?? SKILL_TIPS.Focus
}

export function missionForSkill(skill) {
  return SKILL_MISSIONS[skill] ?? SKILL_MISSIONS.Focus
}
