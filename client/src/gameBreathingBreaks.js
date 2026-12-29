const suppressedGames = new Set()

export function isBreathingBreakSuppressed(gameId) {
  return Boolean(gameId && suppressedGames.has(gameId))
}

export function suppressBreathingBreak(gameId) {
  if (gameId) suppressedGames.add(gameId)
}

export function resetBreathingBreak(gameId) {
  if (gameId) suppressedGames.delete(gameId)
}
