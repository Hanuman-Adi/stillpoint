// Guided "Today's session" helpers: step state, score comparison, tips and missions.
// Small, pure, and stored in localStorage only — no database changes.

import { formatDay } from './dashboardLogic'
import { localToday } from './dailyChallenge'
import { filterCurrentSessions } from './gamesList'

export const GUIDE_STEPS = ['Mood', 'Breathe', 'Play', 'Reflect', 'Summary']

const GUIDE_KEY = 'think_calm_guided_session'
const EMPTY_GUIDE = {
  breathingDone: false,
  breathingSkipped: false,
  reflectionDone: false,
  done: false,
}

const GAME_TIPS = {
  'colour-focus':
    'Read the banner first: INK rounds ask for the swatch colour, and WORD rounds ask for the colour the word names.',
  'calm-math':
    'Take one step at a time: three correct in a row moves you up, and the timer is easier when you do not rush.',
  'pattern-recall':
    'Watch each tile flash in order and silently name its position before you tap the pattern back.',
  'tower-streams':
    'Capture nearby towers first so your troops travel a short, safe path.',
}

const SKILL_TIPS = {
  Focus: 'Do one thing at a time and let distractions wait.',
  Patience: 'Slow your breathing before you answer, not after.',
  Memory: 'Repeat what you need to remember in small chunks.',
}

const SKILL_MISSIONS = {
  Focus:
    'Pick one small task, put your phone out of reach for 5 minutes, and finish only that task.',
  Patience:
    'Next time you notice you are rushing today, pause for one slow breath before you answer or reply.',
  Memory: 'Name three things you saw or did today, in order, without looking at notes.',
}

export function loadGuide(today = localToday()) {
  try {
    const saved = JSON.parse(localStorage.getItem(GUIDE_KEY) || 'null')
    if (saved && saved.day === today) {
      return { ...EMPTY_GUIDE, ...saved, day: today }
    }
  } catch {
    // ignore storage errors
  }
  return { ...EMPTY_GUIDE, day: today }
}

export function saveGuide(guide, today = localToday()) {
  try {
    localStorage.setItem(GUIDE_KEY, JSON.stringify({ ...guide, day: today }))
  } catch {
    // ignore storage errors
  }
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
      message: `Today's score is ${today}%. This is your first recorded score for this game, so there is no last-time score to compare.`,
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
      message: `Your score rose by ${delta} ${delta === 1 ? 'point' : 'points'} from last time: ${previous}% → ${today}%.`,
    }
  }

  if (delta < 0) {
    const drop = Math.abs(delta)
    return {
      direction: 'down',
      today,
      previous,
      delta,
      message: `Your score dropped by ${drop} ${drop === 1 ? 'point' : 'points'} from last time: ${previous}% → ${today}%.`,
    }
  }

  return {
    direction: 'same',
    today,
    previous,
    delta: 0,
    message: `Your score is the same as last time: ${today}%.`,
  }
}

export function tipForGame(gameId, skill) {
  return GAME_TIPS[gameId] ?? SKILL_TIPS[skill] ?? SKILL_TIPS.Focus
}

export function missionForSkill(skill) {
  return SKILL_MISSIONS[skill] ?? SKILL_MISSIONS.Focus
}
