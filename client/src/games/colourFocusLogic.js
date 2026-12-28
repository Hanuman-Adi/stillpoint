export const GAME_ID = 'colour-focus'
export const TOTAL_ROUNDS = 20
export const BREATH_SECONDS = 20
export const START_LEVEL = 1
export const MAX_LEVEL = 3
export const LEVEL_SECONDS = [6, 4.5, 3.5]
export const COLOURS = ['red', 'blue', 'green', 'yellow']

export const LEVEL_COLOURS = [
  ['red', 'blue', 'green', 'yellow'],
  ['red', 'blue', 'green', 'yellow', 'orange', 'purple'],
  ['blue', 'sky', 'teal', 'green', 'purple', 'pink'],
]

export const COLOUR_HEX = {
  red: '#EF4444',
  blue: '#2563EB',
  green: '#22C55E',
  yellow: '#FACC15',
  orange: '#F97316',
  purple: '#9333EA',
  sky: '#38BDF8',
  teal: '#14B8A6',
  pink: '#EC4899',
}

export const COLOUR_NAMES = {
  red: 'Red',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
  orange: 'Orange',
  purple: 'Purple',
  sky: 'Sky',
  teal: 'Teal',
  pink: 'Pink',
}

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
  lastInk: null,
  lastOrder: null,
  lastAnswerPos: null,
  sameAnswerPosRun: 0,
  selected: null,
  feedback: null,
  timeLeft: LEVEL_SECONDS[0],
  accuracy: 0,
  durationSec: 0,
  startedAt: 0,
}

function clampLevel(level) {
  return Math.min(MAX_LEVEL, Math.max(START_LEVEL, level))
}

export function roundSeconds(level) {
  return LEVEL_SECONDS[clampLevel(level) - 1]
}

export function colourPool(level) {
  return LEVEL_COLOURS[clampLevel(level) - 1]
}

function randInt(min, max, rng = Math.random) {
  const value = Math.floor(rng() * (max - min + 1)) + min
  return Math.min(max, Math.max(min, value))
}

// Fisher-Yates shuffle: every ordering is possible, with no fixed sequence.
function shuffle(list, rng = Math.random) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randInt(0, i, rng)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function sameOrder(a, b) {
  if (!b || a.length !== b.length) return false
  return a.every((item, index) => item === b[index])
}

// Random ink and word from the current level's colours, always different.
// A round never repeats the previous ink or button order, and never puts the
// correct answer in the same position for a third round in a row.
export function createRound(level = START_LEVEL, history = {}, rng = Math.random) {
  const pool = colourPool(level)
  const inkChoices = pool.filter((colour) => colour !== history.lastInk)
  const ink = inkChoices[randInt(0, inkChoices.length - 1, rng)]

  const wordChoices = pool.filter((colour) => colour !== ink)
  const word = wordChoices[randInt(0, wordChoices.length - 1, rng)]

  const wouldMakeThirdInPosition = (position) =>
    history.lastAnswerPos === position && history.sameAnswerPosRun >= 2

  let options = null
  let answerPos = -1
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidate = shuffle(pool, rng)
    const position = candidate.indexOf(ink)
    if (!sameOrder(candidate, history.lastOrder) && !wouldMakeThirdInPosition(position)) {
      options = candidate
      answerPos = position
      break
    }
  }

  if (!options) {
    options = shuffle(pool, rng)
    answerPos = options.indexOf(ink)

    if (wouldMakeThirdInPosition(answerPos)) {
      const positions = options
        .map((_, index) => index)
        .filter((index) => index !== answerPos)
      const newPos = positions[randInt(0, positions.length - 1, rng)]
      ;[options[answerPos], options[newPos]] = [options[newPos], options[answerPos]]
      answerPos = newPos
    }

    if (sameOrder(options, history.lastOrder)) {
      const positions = options.map((_, index) => index).filter((index) => index !== answerPos)
      ;[options[positions[0]], options[positions[1]]] = [
        options[positions[1]],
        options[positions[0]],
      ]
    }
  }

  return { word, ink, answer: ink, options }
}

function nextRoundHistory(round, history) {
  const answerPos = round.options.indexOf(round.ink)
  return {
    lastInk: round.ink,
    lastOrder: round.options,
    lastAnswerPos: answerPos,
    sameAnswerPosRun:
      history.lastAnswerPos === answerPos ? (history.sameAnswerPosRun ?? 0) + 1 : 1,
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
    case 'START_GAME': {
      const round = createRound(START_LEVEL, {})
      return {
        ...initialColourFocusState,
        phase: 'question',
        round,
        ...nextRoundHistory(round, {}),
        startedAt: action.now,
      }
    }

    case 'TICK': {
      if (state.phase !== 'question') return state
      const step = Math.max(0, action.seconds ?? 1)

      if (state.timeLeft <= step + 1e-9) {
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

      return { ...state, timeLeft: state.timeLeft - step }
    }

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
        return {
          ...state,
          phase: 'breathing',
          wrongInRow: 0,
          level,
          selected: null,
          feedback: null,
        }
      }

      const round = createRound(level, state)
      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        level,
        round,
        ...nextRoundHistory(round, state),
        selected: null,
        feedback: null,
        timeLeft: roundSeconds(level),
      }
    }

    case 'END_BREATHING': {
      if (state.phase !== 'breathing') return state
      const round = createRound(state.level, state)
      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        round,
        ...nextRoundHistory(round, state),
        selected: null,
        feedback: null,
        timeLeft: roundSeconds(state.level),
        pauses: state.pauses + (action.completed ? 1 : 0),
      }
    }

    default:
      return state
  }
}
