import db from './db.js'

const SESSION_COLUMNS =
  'id, user_id, game, accuracy, best_level, duration_sec, pauses, created_at'

export function saveGameSession(userId, result) {
  const { game, accuracy, pauses = 0 } = result ?? {}
  const bestLevel = result?.bestLevel ?? result?.best_level
  const durationSec = result?.durationSec ?? result?.duration_sec
  const cleanGame = typeof game === 'string' ? game.trim() : ''

  if (!cleanGame || cleanGame.length > 50) {
    return { error: 'Game name is required' }
  }

  if (typeof accuracy !== 'number' || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
    return { error: 'Accuracy must be a number from 0 to 100' }
  }

  if (!Number.isInteger(bestLevel) || bestLevel < 0) {
    return { error: 'Best level must be a non-negative integer' }
  }

  if (!Number.isInteger(durationSec) || durationSec < 0) {
    return { error: 'Duration must be a non-negative integer' }
  }

  if (!Number.isInteger(pauses) || pauses < 0) {
    return { error: 'Pauses must be a non-negative integer' }
  }

  const resultInsert = db
    .prepare(
      'INSERT INTO game_sessions (user_id, game, accuracy, best_level, duration_sec, pauses) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .run(userId, cleanGame, accuracy, bestLevel, durationSec, pauses)

  const session = db
    .prepare(`SELECT ${SESSION_COLUMNS} FROM game_sessions WHERE id = ?`)
    .get(Number(resultInsert.lastInsertRowid))

  return { session }
}

export function listGameSessions(userId, game) {
  if (game) {
    return db
      .prepare(
        `SELECT ${SESSION_COLUMNS} FROM game_sessions WHERE user_id = ? AND game = ? ORDER BY id DESC`,
      )
      .all(userId, game)
  }

  return db
    .prepare(`SELECT ${SESSION_COLUMNS} FROM game_sessions WHERE user_id = ? ORDER BY id DESC`)
    .all(userId)
}
