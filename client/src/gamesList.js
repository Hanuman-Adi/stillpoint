// The games and which skill each one trains.

export const GAMES = [
  {
    id: 'colour-focus',
    to: '/games/colour-focus',
    skill: 'Focus',
    label: 'Play Colour Focus (Focus)',
  },
  {
    id: 'tower-streams',
    to: '/games/tower-streams',
    skill: 'Focus',
    label: 'Play Tower Streams (Focus)',
  },
  {
    id: 'calm-math',
    to: '/games/calm-math',
    skill: 'Patience',
    label: 'Start Calm Math Sprint (Patience)',
  },
  {
    id: 'pattern-recall',
    to: '/games/pattern-recall',
    skill: 'Memory',
    label: 'Play Pattern Recall (Memory)',
  },
]

export function mainGameFor(skill) {
  return GAMES.find((game) => game.skill === skill) ?? GAMES[0]
}

export function otherGamesFor(skill) {
  return GAMES.filter((game) => game.skill !== skill)
}

export function skillGamesFor(skill) {
  return GAMES.filter((game) => game.skill === skill)
}
