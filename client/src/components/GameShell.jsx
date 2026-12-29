import { useContext, useLayoutEffect } from 'react'
import GameHeaderContext from '../GameHeaderContext'
import GameAnimal from './GameAnimal'

function GameShell({
  title,
  round,
  score,
  roundLabel,
  scoreLabel,
  className = '',
  animal,
  animalPaused = false,
  children,
}) {
  const headerContext = useContext(GameHeaderContext)
  if (!headerContext) throw new Error('GameShell must be rendered inside AppLayout.')
  const { setGameHeader } = headerContext

  useLayoutEffect(() => {
    setGameHeader({ title, round, score, roundLabel, scoreLabel })
    return () => setGameHeader(null)
  }, [setGameHeader, title, round, score, roundLabel, scoreLabel])

  return (
    <main className={`tc-game-screen game-shell-screen ${className}`}>
      <div className="game-shell-stage">
        <section className="game-shell np-card">
          <div className="game-shell-board">{children}</div>
        </section>
        {animal && <GameAnimal animal={animal} paused={animalPaused} />}
      </div>
    </main>
  )
}

export default GameShell
