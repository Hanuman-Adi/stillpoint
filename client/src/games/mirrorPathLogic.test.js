import assert from 'node:assert/strict'
import {
  createPuzzle,
  GAME_ID,
  getLevelConfig,
  getSideDots,
  initialMirrorPathState,
  MAX_LEVEL,
  MIN_LEVEL,
  mirrorPathReducer,
  reflectDirection,
  TOTAL_ROUNDS,
  traceRay,
} from './mirrorPathLogic.js'

// Check basic constants
assert.equal(GAME_ID, 'pattern-recall')
assert.equal(TOTAL_ROUNDS, 8)
assert.deepEqual(getLevelConfig(1), { size: 4, mirrors: 3, showMs: 4000, minHits: 1 })
assert.deepEqual(getLevelConfig(2), { size: 5, mirrors: 5, showMs: 4000, minHits: 2 })
assert.deepEqual(getLevelConfig(3), { size: 5, mirrors: 7, showMs: 3000, minHits: 3 })

// Check reflections for both mirrors and all 4 directions
assert.deepEqual(reflectDirection(0, 1, '/'), { dr: -1, dc: 0 })
assert.deepEqual(reflectDirection(0, -1, '/'), { dr: 1, dc: 0 })
assert.deepEqual(reflectDirection(1, 0, '/'), { dr: 0, dc: -1 })
assert.deepEqual(reflectDirection(-1, 0, '/'), { dr: 0, dc: 1 })

assert.deepEqual(reflectDirection(0, 1, '\\'), { dr: 1, dc: 0 })
assert.deepEqual(reflectDirection(0, -1, '\\'), { dr: -1, dc: 0 })
assert.deepEqual(reflectDirection(1, 0, '\\'), { dr: 0, dc: 1 })
assert.deepEqual(reflectDirection(-1, 0, '\\'), { dr: 0, dc: -1 })

// Check side dot numbering on 4x4 grid (16 dots clockwise)
const dots4 = getSideDots(4)
assert.equal(dots4.length, 16)
assert.equal(dots4[0].id, 1)
assert.equal(dots4[0].side, 'top')
assert.equal(dots4[4].id, 5)
assert.equal(dots4[4].side, 'right')
assert.equal(dots4[8].id, 9)
assert.equal(dots4[8].side, 'bottom')
assert.equal(dots4[12].id, 13)
assert.equal(dots4[12].side, 'left')

// Straight shot with no mirrors: top col 1 (dot 2) -> bottom col 1 (dot 11)
const straight = traceRay(4, [], 2)
assert.equal(straight.hits, 0)
assert.equal(straight.exitId, 11)
assert.equal(straight.path.length, 2)

// Single '/' mirror at (1, 1): entering from top col 1 (dot 2) bounces left -> left row 1 (dot 15)
const singleSlash = traceRay(4, [{ row: 1, col: 1, type: '/' }], 2)
assert.equal(singleSlash.hits, 1)
assert.equal(singleSlash.exitId, 15)
assert.equal(singleSlash.path.length, 3)

// Reversibility: entering from dot 15 hits the same '/' mirror and exits dot 2
const reverseSlash = traceRay(4, [{ row: 1, col: 1, type: '/' }], 15)
assert.equal(reverseSlash.hits, 1)
assert.equal(reverseSlash.exitId, 2)

// Double bounce on 5x5: top col 0 (dot 1) -> '\' at (1,0) turns right -> '/' at (1,3) turns up -> top col 3 (dot 4)
const doubleBounce = traceRay(
  5,
  [
    { row: 1, col: 0, type: '\\' },
    { row: 1, col: 3, type: '/' },
  ],
  1,
)
assert.equal(doubleBounce.hits, 2)
assert.equal(doubleBounce.exitId, 4)
assert.equal(doubleBounce.path.length, 4)

// Puzzle generation guarantees across all levels
for (let level = 1; level <= 3; level += 1) {
  const cfg = getLevelConfig(level)
  for (let i = 0; i < 25; i += 1) {
    const puzzle = createPuzzle(level)
    assert.equal(puzzle.size, cfg.size)
    assert.equal(puzzle.mirrors.length, cfg.mirrors)
    assert.equal(puzzle.showMs, cfg.showMs)
    assert.ok(puzzle.hits >= cfg.minHits, `L${level} hits ${puzzle.hits} < ${cfg.minHits}`)
    assert.ok(puzzle.exitId >= 1 && puzzle.exitId <= cfg.size * 4)
    const verify = traceRay(puzzle.size, puzzle.mirrors, puzzle.entryId)
    assert.equal(verify.exitId, puzzle.exitId)
    assert.equal(verify.hits, puzzle.hits)
  }
}

// Reducer: 2 right -> level up, 2 wrong -> breathe + level down, 8 rounds -> result
let state = initialMirrorPathState
const p1 = createPuzzle(1)
state = mirrorPathReducer(state, { type: 'START_GAME', puzzle: p1, now: 1000 })
assert.equal(state.phase, 'showing')
assert.equal(state.round, 1)

// Win round 1
state = mirrorPathReducer(state, { type: 'BEGIN_INPUT' })
state = mirrorPathReducer(state, { type: 'SELECT_DOT', dotId: p1.exitId })
assert.equal(state.feedback, 'correct')
state = mirrorPathReducer(state, { type: 'RESOLVE_ROUND', nextPuzzle: createPuzzle(1), now: 2000 })
assert.equal(state.level, 1)
assert.equal(state.round, 2)

// Win round 2 -> level up to 2
state = mirrorPathReducer(state, { type: 'BEGIN_INPUT' })
state = mirrorPathReducer(state, { type: 'SELECT_DOT', dotId: state.puzzle.exitId })
state = mirrorPathReducer(state, { type: 'RESOLVE_ROUND', nextPuzzle: createPuzzle(2), now: 3000 })
assert.equal(state.level, 2)
assert.equal(state.bestLevel, 2)
assert.equal(state.round, 3)

// Wrong round 3
const wrongDot3 = state.puzzle.exitId === 1 ? 2 : 1
state = mirrorPathReducer(state, { type: 'BEGIN_INPUT' })
state = mirrorPathReducer(state, { type: 'SELECT_DOT', dotId: wrongDot3 })
assert.equal(state.feedback, 'wrong')
state = mirrorPathReducer(state, { type: 'RESOLVE_ROUND', nextPuzzle: createPuzzle(2), now: 4000 })
assert.equal(state.phase, 'showing')
assert.equal(state.level, 2)

// Wrong round 4 -> breathing + level down to 1
const wrongDot4 = state.puzzle.exitId === 1 ? 2 : 1
state = mirrorPathReducer(state, { type: 'BEGIN_INPUT' })
state = mirrorPathReducer(state, { type: 'SELECT_DOT', dotId: wrongDot4 })
state = mirrorPathReducer(state, { type: 'RESOLVE_ROUND', nextPuzzle: createPuzzle(1), now: 5000 })
assert.equal(state.phase, 'breathing')
assert.equal(state.level, 1)

// End breathing
state = mirrorPathReducer(state, { type: 'END_BREATHING', completed: true })
assert.equal(state.phase, 'showing')
assert.equal(state.pauses, 1)

// Win rounds 5..8 -> reach result (6 wins / 8 = 75%), level climbs to MAX_LEVEL
while (state.phase !== 'result') {
  state = mirrorPathReducer(state, { type: 'BEGIN_INPUT' })
  state = mirrorPathReducer(state, { type: 'SELECT_DOT', dotId: state.puzzle.exitId })
  state = mirrorPathReducer(state, { type: 'RESOLVE_ROUND', nextPuzzle: createPuzzle(state.level), now: 9000 })
}
assert.equal(state.phase, 'result')
assert.equal(state.wins, 6)
assert.equal(state.accuracy, 75)
assert.equal(state.bestLevel, MAX_LEVEL)
assert.ok(state.level >= MIN_LEVEL)

console.log('mirrorPathLogic tests passed!')
