import assert from 'node:assert/strict'
import { getTryNextSuggestion } from './resultSuggestion.js'

assert.equal(getTryNextSuggestion({ gameId: 'red-disk', score: 90, mood: 'Frustrated' }).to, '/breathing')
assert.equal(getTryNextSuggestion({ gameId: 'red-disk', score: 40 }).gameId, 'reverse-arrow')
assert.equal(getTryNextSuggestion({ gameId: 'red-disk', score: 65 }).type, 'play-again')

const highResult = getTryNextSuggestion({
  gameId: 'red-disk',
  score: 90,
  sessions: [
    { game: 'reverse-arrow', created_at: '2026-12-29 12:00:00' },
    { game: 'colour-focus', created_at: '2026-12-28 12:00:00' },
  ],
})
assert.equal(highResult.gameId, 'colour-focus')

console.log('resultSuggestion checks passed')
