import { roundAccuracy } from '../gameAccuracy'

export const GAME_ID = 'calm-math'
export const TOTAL_QUESTIONS = 10
export const QUESTION_SECONDS = 15
export const BREATH_SECONDS = 20
export const START_LEVEL = 1
export const MAX_LEVEL = 3

export const initialCalmMathState = {
  phase: 'intro',
  index: 0,
  correct: 0,
  level: START_LEVEL,
  bestLevel: START_LEVEL,
  correctInRow: 0,
  wrongInRow: 0,
  pauses: 0,
  question: null,
  selected: null,
  feedback: null,
  timeLeft: QUESTION_SECONDS,
  accuracy: 0,
  durationSec: 0,
  startedAt: 0,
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

function buildOptions(answer) {
  const spread = Math.max(2, Math.round(Math.abs(answer) * 0.25) + 2)
  const options = new Set([answer])
  let guard = 0
  while (options.size < 4 && guard < 200) {
    guard += 1
    const delta = randInt(1, spread)
    options.add(answer + (Math.random() < 0.5 ? -delta : delta))
  }
  return shuffle([...options])
}

function makeQuestion(text, answer) {
  return { text, answer, options: buildOptions(answer) }
}

function questionLevel1() {
  const a = randInt(2, 30)
  const b = randInt(1, 15)
  if (Math.random() < 0.5) return makeQuestion(`${a} + ${b}`, a + b)
  const big = Math.max(a, b)
  const small = Math.min(a, b)
  return makeQuestion(`${big} - ${small}`, big - small)
}

function questionLevel2() {
  if (Math.random() < 0.5) {
    const a = randInt(2, 12)
    const b = randInt(2, 12)
    return makeQuestion(`${a} × ${b}`, a * b)
  }
  const divisor = randInt(2, 12)
  const quotient = randInt(2, 12)
  return makeQuestion(`${divisor * quotient} ÷ ${divisor}`, quotient)
}

function questionLevel3() {
  const pattern = randInt(1, 4)

  if (pattern === 1) {
    const a = randInt(1, 20)
    const b = randInt(2, 9)
    const c = randInt(2, 9)
    return makeQuestion(`${a} + ${b} × ${c}`, a + b * c)
  }

  if (pattern === 2) {
    const b = randInt(2, 9)
    const c = randInt(2, 9)
    const product = b * c
    const a = product + randInt(0, 20)
    return makeQuestion(`${a} - ${b} × ${c}`, a - product)
  }

  if (pattern === 3) {
    const a = randInt(1, 30)
    const divisor = randInt(2, 9)
    const quotient = randInt(2, 9)
    return makeQuestion(`${a} + ${divisor * quotient} ÷ ${divisor}`, a + quotient)
  }

  const divisor = randInt(2, 9)
  const quotient = randInt(2, 9)
  const a = divisor * quotient + randInt(0, 15)
  return makeQuestion(`${a} - ${divisor * quotient} ÷ ${divisor}`, a - quotient)
}

export function createQuestion(level) {
  if (level <= 1) return questionLevel1()
  if (level === 2) return questionLevel2()
  return questionLevel3()
}

function finishSession(state, now) {
  return {
    ...state,
    phase: 'result',
    question: null,
    selected: null,
    feedback: null,
    accuracy: roundAccuracy(state.correct, TOTAL_QUESTIONS),
    durationSec: Math.max(1, Math.round((now - state.startedAt) / 1000)),
  }
}

export function calmMathReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialCalmMathState,
        phase: 'question',
        question: createQuestion(START_LEVEL),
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
      const isRight = action.option === state.question.answer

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
      if (state.index + 1 >= TOTAL_QUESTIONS) return finishSession(state, action.now)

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
        question: createQuestion(level),
        selected: null,
        feedback: null,
        timeLeft: QUESTION_SECONDS,
      }
    }

    case 'END_BREATHING':
      if (state.phase !== 'breathing') return state
      return {
        ...state,
        phase: 'question',
        index: state.index + 1,
        question: createQuestion(state.level),
        selected: null,
        feedback: null,
        timeLeft: QUESTION_SECONDS,
        pauses: state.pauses + (action.completed ? 1 : 0),
      }

    default:
      return state
  }
}
