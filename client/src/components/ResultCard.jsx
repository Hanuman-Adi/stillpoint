import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressGraph from './ProgressGraph'
import ReflectionQuestion from './ReflectionQuestion'
import { useLanguage } from '../LanguageContext'
import { fetchGameSessions } from '../gameSessions'
import { GAMES } from '../gamesList'
import { getTryNextSuggestion } from '../resultSuggestion'

function titleForScore(score, t) {
  if (score >= 80) return t('result.titleGreat')
  if (score >= 50) return t('result.titleGood')
  return t('result.titlePractise')
}

export default function ResultCard({
  gameId,
  score,
  level,
  durationSec,
  pauses,
  sessionId,
  saveStatus,
  onRetry,
  onPlayAgain,
  className = '',
}) {
  const { t } = useLanguage()
  const numericScore = Math.round(Number(score) || 0)
  const retry = onRetry || onPlayAgain
  const [mood, setMood] = useState(null)
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    let cancelled = false
    fetchGameSessions()
      .then((data) => {
        if (!cancelled) setSessions(Array.isArray(data.sessions) ? data.sessions : [])
      })
      .catch(() => {
        if (!cancelled) setSessions([])
      })
    return () => {
      cancelled = true
    }
  }, [sessionId])

  const suggestion = getTryNextSuggestion({
    gameId,
    score: numericScore,
    mood,
    sessions,
  })
  const suggestedGame = GAMES.find((game) => game.id === suggestion.gameId)
  const suggestionLabel =
    suggestion.type === 'breathing'
      ? t('tryNext.breathing')
      : suggestion.type === 'play-again'
        ? t('result.playAgain')
        : suggestedGame
          ? t(suggestedGame.label)
          : t('tryNext.otherGame')
  const playAgainPrimary =
    numericScore >= 50 && numericScore < 80 && mood !== 'Frustrated'
  const showTryNext =
    suggestion.type === 'breathing' ||
    (suggestion.type === 'game' && suggestion.gameId !== gameId && Boolean(suggestion.to))

  return (
    <section className={`shared-result-card np-card text-center ${className}`}>
      <div className="shared-result-heading">
        <h1>{titleForScore(numericScore, t)}</h1>
        {saveStatus === 'saved' && (
          <span className="shared-result-saved" aria-label={t('common.resultSaved')}>✓</span>
        )}
        {saveStatus === 'error' && (
          <button type="button" onClick={retry} className="shared-result-retry" role="alert">
            {t('common.tryAgain')}
          </button>
        )}
      </div>

      <div className="shared-result-stats" aria-label={t('result.statsLabel')}>
        <div><span>{t('common.accuracy')}</span><strong>{numericScore}%</strong></div>
        <div><span>{t('common.level')}</span><strong>{level ?? 1}</strong></div>
        <div><span>{t('common.time')}</span><strong>{Math.max(0, Math.round(Number(durationSec) || 0))}s</strong></div>
        <div><span>{t('common.pauses')}</span><strong>{Number(pauses) || 0}</strong></div>
      </div>

      <div className="shared-result-graph">
        <ProgressGraph gameId={gameId} refreshKey={sessionId} variant="result" />
      </div>

      <ReflectionQuestion
        sessionId={sessionId}
        compact
        onSaved={(selectedMood) => setMood(selectedMood)}
      />

      {showTryNext && (
        <p className="shared-result-reason">
          <span>{t('tryNext.label')}</span> {t(suggestion.reasonKey)}
        </p>
      )}

      <div className="shared-result-actions">
        <button
          type="button"
          disabled={saveStatus === 'saving'}
          onClick={onPlayAgain}
          className={`np-btn ${playAgainPrimary ? 'np-btn-primary' : ''}`}
        >
          {t('result.playAgain')}
        </button>
        {showTryNext && suggestion.to && (
          <Link
            to={suggestion.to}
            className={`np-btn shared-result-next ${playAgainPrimary ? '' : 'np-btn-primary'}`}
          >
            {t('tryNext.tryNext')}: {suggestionLabel}
          </Link>
        )}
        <Link to="/home" className="np-btn">{t('result.home')}</Link>
      </div>
    </section>
  )
}
