import { useState } from 'react'
import MoodDisplay from './MoodDisplay'
import { saveGameMood } from '../gameSessions'
import { useLanguage } from '../LanguageContext'

function ReflectionQuestion({ sessionId, onSaved, compact = false }) {
  const { t } = useLanguage()
  const [mood, setMood] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function chooseMood(option) {
    if (!sessionId || status === 'saving') return
    setMood(option)
    setStatus('saving')
    setError('')

    try {
      await saveGameMood(sessionId, option)
      setStatus('saved')
      onSaved?.(option)
    } catch (err) {
      setStatus('error')
      setError(err.message || t('reflection.error'))
    }
  }

  return (
    <div className={compact
      ? 'rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] px-2 py-1.5 text-left'
      : 'mt-4 rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4 text-left'}>
      <p className={compact ? 'text-xs font-semibold text-[var(--tc-charcoal)]' : 'text-sm font-semibold text-[var(--tc-charcoal)]'}>
        {t('reflection.question')}
      </p>
      {!compact && <p className="mt-0.5 text-xs text-[var(--tc-muted)]">{t('reflection.optional')}</p>}

      <MoodDisplay
        variant="picker"
        value={mood}
        onSelect={chooseMood}
        disabled={!sessionId || status === 'saving'}
        className={compact ? 'mt-1' : 'mt-3'}
      />

      <div className={compact ? 'mt-1 min-h-0 text-xs' : 'mt-2 min-h-4 text-xs'} aria-live="polite">
        {!sessionId && <p className="text-[var(--tc-faint)]">{t('reflection.unavailable')}</p>}
        {sessionId && status === 'saved' && (
          <p className="text-[var(--tc-plum)]">{t('reflection.saved')}</p>
        )}
        {status === 'error' && <p className="text-[#8B2E2E]">{error}</p>}
      </div>
    </div>
  )
}

export default ReflectionQuestion
