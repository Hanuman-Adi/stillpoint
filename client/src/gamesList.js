// The games and which skill each one trains.

export const GAMES = [
  {
    id: 'colour-focus',
    to: '/games/colour-focus',
    skill: 'Focus',
    label: 'games.colour-focus.label',
  },
  {
    id: 'tower-streams',
    to: '/games/tower-streams',
    skill: 'Focus',
    label: 'games.tower-streams.label',
  },
  {
    id: 'calm-math',
    to: '/games/calm-math',
    skill: 'Patience',
    label: 'games.calm-math.label',
  },
  {
    id: 'pattern-recall',
    to: '/games/pattern-recall',
    skill: 'Memory',
    label: 'games.pattern-recall.label',
  },
]

const GAME_IDS = new Set(GAMES.map((game) => game.id))

export function isCurrentGame(gameId) {
  return GAME_IDS.has(gameId)
}

export function filterCurrentSessions(sessions) {
  if (!Array.isArray(sessions)) return []
  return sessions.filter((session) => session && isCurrentGame(session.game))
}

export function mainGameFor(skill) {
  return GAMES.find((game) => game.skill === skill) ?? GAMES[0]
}

export function otherGamesFor(skill) {
  return GAMES.filter((game) => game.skill !== skill)
}

export function skillGamesFor(skill) {
  return GAMES.filter((game) => game.skill === skill)
}
