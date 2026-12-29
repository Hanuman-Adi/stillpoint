import { roundAccuracy } from '../gameAccuracy'

export const GAME_ID = 'pattern-recall'
export const TOTAL_ROUNDS = 8
export const MIN_LEVEL = 3
export const START_LEVEL = 3
export const INTRO_SECONDS = 20
export const BREATH_SECONDS = 20

export const initialPatternRecallState = {
  phase: 'intro',
  round: 0,
  level: START_LEVEL,
  bestLevel: START_LEVEL,
  wins: 0,
  winsInRow: 0,
  failsInRow: 0,
  sequence: [],
  flashIndex: -1,
  inputIndex: 0,
  selectedTile: null,
  feedback: null,
  pauses: 0,
  accuracy: 0,
  durationSec: 0,
  startedAt: 0,
}

export function createSequence(length) {
  return Array.from({ length }, () => Math.floor(Math.random() * 9))
}

function finishSession(state, now, wins) {
  return {
    ...state,
    phase: 'result',
    wins,
    accuracy: roundAccuracy(wins, TOTAL_ROUNDS),
    durationSec: Math.max(1, Math.round((now - state.startedAt) / 1000)),
    sequence: [],
    flashIndex: -1,
    inputIndex: 0,
    selectedTile: null,
    feedback: null,
  }
}

export function patternRecallReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialPatternRecallState,
        phase: 'showing',
        round: 1,
        sequence: action.sequence,
        startedAt: action.now,
      }

    case 'LOAD_SEQUENCE':
      if (state.phase !== 'showing' || state.sequence.length > 0) return state
      return {
        ...state,
        sequence: action.sequence,
        flashIndex: -1,
        inputIndex: 0,
        feedback: null,
        selectedTile: null,
      }

    case 'SET_FLASH_INDEX':
      if (state.phase !== 'showing') return state
      return { ...state, flashIndex: action.index }

    case 'BEGIN_INPUT':
      if (state.phase !== 'showing') return state
      return {
        ...state,
        phase: 'input',
        flashIndex: -1,
        inputIndex: 0,
        feedback: null,
        selectedTile: null,
      }

    case 'PRESS_TILE': {
      if (state.phase !== 'input') return state

      const expected = state.sequence[state.inputIndex]
      if (action.tile !== expected) {
        return { ...state, phase: 'feedback', feedback: 'wrong', selectedTile: action.tile }
      }

      if (state.inputIndex === state.sequence.length - 1) {
        return {
          ...state,
          phase: 'feedback',
          feedback: 'correct',
          selectedTile: action.tile,
          inputIndex: state.inputIndex + 1,
        }
      }

      return { ...state, inputIndex: state.inputIndex + 1, selectedTile: action.tile }
    }

    case 'RESOLVE_ROUND': {
      if (state.phase !== 'feedback') return state

      if (state.feedback === 'correct') {
        const wins = state.wins + 1
        let winsInRow = state.winsInRow + 1
        let level = state.level
        let bestLevel = state.bestLevel

        if (winsInRow === 3) {
          level = state.level + 1
          bestLevel = Math.max(bestLevel, level)
          winsInRow = 0
        }

        const next = { ...state, wins, winsInRow, failsInRow: 0, level, bestLevel }
        if (state.round === TOTAL_ROUNDS) return finishSession(next, action.now, wins)

        return {
          ...next,
          phase: 'showing',
          round: state.round + 1,
          sequence: [],
          flashIndex: -1,
          inputIndex: 0,
          feedback: null,
          selectedTile: null,
        }
      }

      if (state.feedback === 'wrong') {
        let failsInRow = state.failsInRow + 1
        let level = state.level
        let offerPause = false

        if (failsInRow === 2) {
          level = Math.max(MIN_LEVEL, state.level - 1)
          failsInRow = 0
          offerPause = true
        }

        const next = { ...state, winsInRow: 0, failsInRow, level }
        if (state.round === TOTAL_ROUNDS) return finishSession(next, action.now, state.wins)

        return {
          ...next,
          phase: offerPause ? 'breathing' : 'showing',
          round: state.round + 1,
          sequence: [],
          flashIndex: -1,
          inputIndex: 0,
          feedback: null,
          selectedTile: null,
        }
      }

      return state
    }

    case 'END_BREATHING':
      if (state.phase !== 'breathing') return state
      return {
        ...state,
        phase: 'showing',
        pauses: state.pauses + (action.completed ? 1 : 0),
        sequence: [],
        flashIndex: -1,
        inputIndex: 0,
        feedback: null,
        selectedTile: null,
      }

    default:
      return state
  }
}
