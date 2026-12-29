import { GAMES } from './gamesList'

export function getTryNextSuggestion({
  gameId,
  score,
  mood = null,
  sessions = [],
}) {
  if (mood === 'Frustrated') {
    return {
      type: 'breathing',
      to: '/breathing',
      reasonKey: 'tryNext.reason.frustrated',
    }
  }

  const current = GAMES.find((game) => game.id === gameId)
  const numericScore = Number(score) || 0

  if (numericScore < 50) {
    const sameSkill = GAMES.filter(
      (game) => game.id !== gameId && game.skill === current?.skill,
    )
    const suggested = sameSkill[0] ?? GAMES.find((game) => game.id !== gameId) ?? GAMES[0]
    return {
      type: 'game',
      to: suggested.to,
      gameId: suggested.id,
      reasonKey: 'tryNext.reason.sameSkill',
    }
  }

  if (numericScore < 80) {
    return {
      type: 'play-again',
      to: null,
      gameId,
      reasonKey: 'tryNext.reason.playAgain',
    }
  }

  const otherSkill = GAMES.filter(
    (game) => game.id !== gameId && game.skill !== current?.skill,
  )
  const playedAt = new Map()
  for (const session of sessions) {
    if (!session?.game || !session.created_at) continue
    const time = new Date(String(session.created_at).replace(' ', 'T')).getTime()
    if (Number.isFinite(time)) {
      const previous = playedAt.get(session.game)
      if (previous === undefined || time > previous) playedAt.set(session.game, time)
    }
  }

  const suggested =
    otherSkill.sort((a, b) => {
      const aTime = playedAt.get(a.id) ?? -1
      const bTime = playedAt.get(b.id) ?? -1
      return aTime - bTime
    })[0] ?? GAMES.find((game) => game.id !== gameId) ?? GAMES[0]

  return {
    type: 'game',
    to: suggested.to,
    gameId: suggested.id,
    reasonKey: 'tryNext.reason.otherSkill',
  }
}
