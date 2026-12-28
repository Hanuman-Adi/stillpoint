// The games and which skill each one trains.

export const GAMES = [
  {
    id: 'red-disk',
    to: '/games/red-disk',
    skill: 'Focus',
    label: 'games.red-disk.label',
  },
  {
    id: 'reverse-arrow',
    to: '/games/reverse-arrow',
    skill: 'Focus',
    label: 'games.reverse-arrow.label',
  },
  {
    id: 'colour-focus',
    to: '/games/colour-focus',
    skill: 'Flexibility',
    label: 'games.colour-focus.label',
  },
  {
    id: 'tower-streams',
    to: '/games/tower-streams',
    skill: 'Flexibility',
    label: 'games.tower-streams.label',
  },
  {
    id: 'calm-math',
    to: '/games/calm-math',
    skill: 'Patience',
    label: 'games.calm-math.label',
  },
  {
    id: 'steady-diya',
    to: '/games/steady-diya',
    skill: 'Patience',
    label: 'games.steady-diya.label',
  },
  {
    id: 'pattern-recall',
    to: '/games/pattern-recall',
    skill: 'Memory',
    label: 'games.pattern-recall.label',
  },
  {
    id: 'market-bag',
    to: '/games/market-bag',
    skill: 'Memory',
    label: 'games.market-bag.label',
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
