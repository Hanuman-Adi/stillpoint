export const GAME_ID = 'colour-focus'
export const TOTAL_ROUNDS = 20
export const BREATH_SECONDS = 20
export const START_LEVEL = 1
export const MAX_LEVEL = 3
// Less time each level: level 1 -> 6s, level 2 -> 4s, level 3 -> 3s per round.
export const LEVEL_SECONDS = [6, 4, 3]
export const COLOURS = ['red', 'blue', 'green', 'yellow']

export const initialColourFocusState = {
  phase: 'intro',
  index: 0,
  correct: 0,
  level: START_LEVEL,
  bestLevel: START_LEVEL,
  correctInRow: 0,
  wrongInRow: 0,
  pauses: 0,
  round: null,
  selected: null,
  feedback: null,
  timeLeft: LEVEL_SECONDS[0],
  accuracy: 0,
  durationSec: 0,
  startedAt: 0,
}

export function roundSeconds(level) {
  const clamped = Math.min(MAX_LEVEL, Math.max(START_LEVEL, level))
  return LEVEL_SECONDS[clamped - 1]
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// The word always shows in a DIFFERENT ink colour; the answer is the ink.
export function createRound() {
  const wordIndex = randInt(0, COLOURS.length - 1)
  let inkIndex = randInt(0, COLOURS.length - 1)
  while (inkIndex === wordIndex) inkIndex = randInt(0, COLOURS.length - 1)

  const ink = COLOURS[inkIndex]
  return {
    word: COLOURS[wordIndex],
    ink,
    answer: ink,
    options: shuffle(COLOURS), // all four colours, unique by construction
  }
}

function finishSession(state, now) {
  return {
    ...state,
    phase: 'result',
    round: null,
    selected: null,
    feedback: null,
    accuracy: Math.round((state.correct / TOTAL_ROUNDS) * 100),
    durationSec: Math.max(1, Math.round((now - state.startedAt) / 1000)),
  }
}

export function colourFocusReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialColourFocusState,
        phase: 'question',
        round: createRound(),
        startedAt: action.now,
      }

    case 'TICK':
      if (state.phase !== 'question') return state
      if (state.timeLeft <= 1) {
        return {
          ...state,
          phase: 'feedback',
          feedback: 'timeout',
          selected: null,
          timeLeft: 0,
          wrongInRow: state.wrongInRow + 1,
          correctInRow: 0,
        }
      }
      return { ...state, timeLeft: state.timeLeft - 1 }

    case 'ANSWER': {
      if (state.phase !== 'question') return state
      const isRight = action.option === state.round.answer

      if (isRight) {
        const correct = state.correct + 1
        const correctInRow = state.correctInRow + 1
        const level =
          correctInRow % 3 === 0 ? Math.min(MAX_LEVEL, state.level + 1) : state.level

        return {
          ...state,
          phase: 'feedback',
          feedback: 'correct',
          selected: action.option,
          correct,
          correctInRow,
          wrongInRow: 0,
          level,
          bestLevel: Math.max(state.bestLevel, level),
        }
      }

      return {
        ...state,
        phase: 'feedback',
        feedback: 'wrong',
        selected: action.option,
        correctInRow: 0,
        wrongInRow: state.wrongInRow + 1,
      }
    }

    case 'RESOLVE': {
      if (state.phase !== 'feedback') return state
      if (state.index + 1 >= TOTAL_ROUNDS) return finishSession(state, action.now)

      const paused = state.wrongInRow >= 2
      const level = paused ? Math.max(START_LEVEL, state.level - 1) : state.level

      if (paused) {
        return { ...state, phase: 'breathing', wrongInRow: 0, level, selected: null, feedback: null }
      }

      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        level,
        round: createRound(),
        selected: null,
        feedback: null,
        timeLeft: roundSeconds(level),
      }
    }

    case 'END_BREATHING':
      if (state.phase !== 'breathing') return state
      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        round: createRound(),
        selected: null,
        feedback: null,
        timeLeft: roundSeconds(state.level),
        pauses: state.pauses + (action.completed ? 1 : 0),
      }

    default:
      return state
  }
}
