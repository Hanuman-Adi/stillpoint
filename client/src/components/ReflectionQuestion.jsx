import { useState } from 'react'
import { MOODS } from '../dailyChallenge'
import { saveGameMood } from '../gameSessions'
import { useLanguage } from '../LanguageContext'

function ReflectionQuestion({ sessionId, onSaved }) {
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
    <div className="mt-4 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4 text-left">
      <p className="text-sm font-semibold text-[#18392B]">{t('reflection.question')}</p>
      <p className="mt-0.5 text-xs text-[#5E7A6B]">{t('reflection.optional')}</p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {MOODS.map((option) => {
          const active = mood === option
          return (
            <button
              key={option}
              type="button"
              disabled={!sessionId || status === 'saving'}
              aria-pressed={active}
              onClick={() => chooseMood(option)}
              className={
                active
                  ? 'rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] px-3 py-2.5 text-sm font-semibold text-[#18392B]'
                  : 'rounded-xl border border-[#CFE0D5] bg-white px-3 py-2.5 text-sm font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3] disabled:cursor-not-allowed disabled:opacity-50'
              }
            >
              {t(`mood.${option}`)}
            </button>
          )
        })}
      </div>

      <div className="mt-2 min-h-4 text-xs" aria-live="polite">
        {!sessionId && <p className="text-[#70897B]">{t('reflection.unavailable')}</p>}
        {sessionId && status === 'saved' && (
          <p className="text-[#2E7D5B]">{t('reflection.saved')}</p>
        )}
        {status === 'error' && <p className="text-[#8B2E2E]">{error}</p>}
      </div>
    </div>
  )
}

export default ReflectionQuestion
