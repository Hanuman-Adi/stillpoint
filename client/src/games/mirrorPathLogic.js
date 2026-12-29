import { roundAccuracy } from '../gameAccuracy'

export const GAME_ID = 'pattern-recall'
export const TOTAL_ROUNDS = 8
export const MIN_LEVEL = 1
export const MAX_LEVEL = 3
export const START_LEVEL = 1
export const BREATH_SECONDS = 20

export const LEVEL_CONFIG = {
  1: { size: 4, mirrors: 3, showMs: 4000, minHits: 1 },
  2: { size: 5, mirrors: 5, showMs: 4000, minHits: 2 },
  3: { size: 5, mirrors: 7, showMs: 3000, minHits: 3 },
}

export function getLevelConfig(level) {
  const clamped = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, level))
  return LEVEL_CONFIG[clamped]
}

export function getSideDots(size) {
  const dots = []

  // Top edge: left -> right (1 .. size)
  for (let i = 0; i < size; i += 1) {
    dots.push({ id: i + 1, side: 'top', index: i, row: 0, col: i, dr: 1, dc: 0 })
  }
  // Right edge: top -> bottom (size+1 .. 2*size)
  for (let i = 0; i < size; i += 1) {
    dots.push({ id: size + i + 1, side: 'right', index: i, row: i, col: size - 1, dr: 0, dc: -1 })
  }
  // Bottom edge: right -> left (2*size+1 .. 3*size)
  for (let i = 0; i < size; i += 1) {
    dots.push({
      id: 2 * size + i + 1,
      side: 'bottom',
      index: i,
      row: size - 1,
      col: size - 1 - i,
      dr: -1,
      dc: 0,
    })
  }
  // Left edge: bottom -> top (3*size+1 .. 4*size)
  for (let i = 0; i < size; i += 1) {
    dots.push({
      id: 3 * size + i + 1,
      side: 'left',
      index: i,
      row: size - 1 - i,
      col: 0,
      dr: 0,
      dc: 1,
    })
  }

  return dots
}

export function getDotEdgePoint(dot, size) {
  if (dot.side === 'top') return { x: dot.col + 0.5, y: 0 }
  if (dot.side === 'right') return { x: size, y: dot.row + 0.5 }
  if (dot.side === 'bottom') return { x: dot.col + 0.5, y: size }
  return { x: 0, y: dot.row + 0.5 }
}

export function reflectDirection(dr, dc, mirror) {
  if (mirror === '/') return { dr: dc === 0 ? 0 : -dc, dc: dr === 0 ? 0 : -dr }
  if (mirror === '\\') return { dr: dc === 0 ? 0 : dc, dc: dr === 0 ? 0 : dr }
  return { dr, dc }
}

function exitIdForCell(size, row, col) {
  if (row < 0) return col + 1
  if (col >= size) return size + row + 1
  if (row >= size) return 2 * size + (size - 1 - col) + 1
  if (col < 0) return 3 * size + (size - 1 - row) + 1
  return -1
}

export function traceRay(size, mirrors, entryId) {
  const dots = getSideDots(size)
  const entry = dots.find((dot) => dot.id === entryId)
  if (!entry) {
    throw new Error(`Invalid entry dot id: ${entryId}`)
  }

  const mirrorMap = new Map()
  for (const m of mirrors) {
    mirrorMap.set(`${m.row},${m.col}`, m.type)
  }

  const path = [getDotEdgePoint(entry, size)]
  const hitCells = []
  let row = entry.row
  let col = entry.col
  let dr = entry.dr
  let dc = entry.dc
  let steps = 0
  const maxSteps = size * size * 4 + 4

  while (row >= 0 && row < size && col >= 0 && col < size && steps < maxSteps) {
    steps += 1
    const mirror = mirrorMap.get(`${row},${col}`)
    if (mirror) {
      path.push({ x: col + 0.5, y: row + 0.5 })
      hitCells.push({ row, col, type: mirror })
      const next = reflectDirection(dr, dc, mirror)
      dr = next.dr
      dc = next.dc
    }
    row += dr
    col += dc
  }

  const exitId = exitIdForCell(size, row, col)
  const exitDot = dots.find((dot) => dot.id === exitId)
  if (exitDot) {
    path.push(getDotEdgePoint(exitDot, size))
  }

  return {
    entryId,
    exitId,
    hits: hitCells.length,
    path,
    hitCells,
  }
}

function shuffle(items, rng) {
  const list = items.slice()
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
  return list
}

function buildFallbackPuzzle(level, cfg, rng) {
  const { size, mirrors: mirrorCount, showMs, minHits } = cfg
  const preset = [
    { row: 1, col: 0, type: '/' },
    { row: 1, col: 2, type: '\\' },
    { row: 3, col: 2, type: '/' },
    { row: 3, col: 0, type: '\\' },
    { row: 0, col: 3, type: '\\' },
    { row: 2, col: 3, type: '/' },
    { row: 4, col: 4, type: '/' },
  ]
  const transforms = shuffle([
    { swap: false, map: (row, col) => [row, col] },
    { swap: true, map: (row, col) => [col, size - 1 - row] },
    { swap: false, map: (row, col) => [size - 1 - row, size - 1 - col] },
    { swap: true, map: (row, col) => [size - 1 - col, row] },
    { swap: true, map: (row, col) => [row, size - 1 - col] },
    { swap: true, map: (row, col) => [size - 1 - row, col] },
    { swap: false, map: (row, col) => [col, row] },
    { swap: false, map: (row, col) => [size - 1 - col, size - 1 - row] },
  ], rng)
  let best = null

  for (const transform of transforms) {
    const mirrors = preset.slice(0, mirrorCount).map((item) => {
      const [row, col] = transform.map(item.row, item.col)
      return { row, col, type: transform.swap ? (item.type === '/' ? '\\' : '/') : item.type }
    })
    const dots = shuffle(getSideDots(size), rng)
    for (const dot of dots) {
      const trace = traceRay(size, mirrors, dot.id)
      if (trace.hits >= minHits && trace.exitId > 0) {
        return { level, size, showMs, minHits, mirrors, ...trace }
      }
      if (!best || trace.hits > best.trace.hits) {
        best = { mirrors, trace }
      }
    }
  }

  return { level, size, showMs, minHits, mirrors: best.mirrors, ...best.trace }
}

export function createPuzzle(level, rng = Math.random) {
  const cfg = getLevelConfig(level)
  const { size, mirrors: mirrorCount, showMs, minHits } = cfg
  const totalCells = size * size
  const allCells = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      allCells.push({ row: r, col: c })
    }
  }
  const allDotIds = getSideDots(size).map((dot) => dot.id)

  for (let attempt = 0; attempt < 300; attempt += 1) {
    const picked = shuffle(allCells, rng).slice(0, Math.min(mirrorCount, totalCells))
    const mirrors = picked.map((cell) => ({
      row: cell.row,
      col: cell.col,
      type: rng() < 0.5 ? '/' : '\\',
    }))

    const candidates = shuffle(allDotIds, rng)
    for (const entryId of candidates) {
      const trace = traceRay(size, mirrors, entryId)
      if (trace.hits >= minHits && trace.exitId > 0) {
        return { level, size, showMs, minHits, mirrors, ...trace }
      }
    }
  }

  return buildFallbackPuzzle(level, cfg, rng)
}

export const initialMirrorPathState = {
  phase: 'intro',
  round: 0,
  level: START_LEVEL,
  bestLevel: START_LEVEL,
  wins: 0,
  winsInRow: 0,
  failsInRow: 0,
  puzzle: null,
  selectedDot: null,
  feedback: null,
  pauses: 0,
  accuracy: 0,
  durationSec: 0,
  startedAt: 0,
}

function finishSession(state, now, wins) {
  return {
    ...state,
    phase: 'result',
    wins,
    accuracy: roundAccuracy(wins, TOTAL_ROUNDS),
    durationSec: Math.max(1, Math.round((now - state.startedAt) / 1000)),
    puzzle: null,
    selectedDot: null,
    feedback: null,
  }
}

export function mirrorPathReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...initialMirrorPathState,
        phase: 'showing',
        round: 1,
        puzzle: action.puzzle,
        startedAt: action.now,
      }

    case 'BEGIN_INPUT':
      if (state.phase !== 'showing') return state
      return {
        ...state,
        phase: 'input',
        selectedDot: null,
        feedback: null,
      }

    case 'SELECT_DOT': {
      if (state.phase !== 'input' || !state.puzzle) return state
      const isCorrect = action.dotId === state.puzzle.exitId
      return {
        ...state,
        phase: 'feedback',
        selectedDot: action.dotId,
        feedback: isCorrect ? 'correct' : 'wrong',
      }
    }

    case 'RESOLVE_ROUND': {
      if (state.phase !== 'feedback') return state

      if (state.feedback === 'correct') {
        const wins = state.wins + 1
        let winsInRow = state.winsInRow + 1
        let level = state.level
        let bestLevel = state.bestLevel

        if (winsInRow === 2) {
          level = Math.min(MAX_LEVEL, state.level + 1)
          bestLevel = Math.max(bestLevel, level)
          winsInRow = 0
        }

        const next = { ...state, wins, winsInRow, failsInRow: 0, level, bestLevel }
        if (state.round === TOTAL_ROUNDS) return finishSession(next, action.now, wins)

        return {
          ...next,
          phase: 'showing',
          round: state.round + 1,
          puzzle: action.nextPuzzle,
          selectedDot: null,
          feedback: null,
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
          puzzle: action.nextPuzzle,
          selectedDot: null,
          feedback: null,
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
        selectedDot: null,
        feedback: null,
      }

    default:
      return state
  }
}
