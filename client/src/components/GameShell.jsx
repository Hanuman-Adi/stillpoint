function GameShell({
  title,
  round,
  score,
  roundLabel,
  scoreLabel,
  className = '',
  children,
}) {
  return (
    <main className={`tc-game-screen game-shell-screen ${className}`}>
      <section className="game-shell np-card">
        <header className="game-shell-header">
          <h1>{title}</h1>
          <div className="game-shell-stats">
            <div>
              <span>{roundLabel}</span>
              <strong>{round}</strong>
            </div>
            <div>
              <span>{scoreLabel}</span>
              <strong>{score}</strong>
            </div>
          </div>
        </header>
        <div className="game-shell-board">{children}</div>
      </section>
    </main>
  )
}

export default GameShell
