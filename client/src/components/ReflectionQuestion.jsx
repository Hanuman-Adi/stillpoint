import { useState } from 'react'
import { MOODS } from '../dailyChallenge'
import { saveGameMood } from '../gameSessions'

function ReflectionQuestion({ sessionId, onSaved }) {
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
      setError(err.message || 'Could not save your reflection.')
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-left">
      <p className="text-sm font-semibold text-slate-200">How did you feel?</p>
      <p className="mt-0.5 text-xs text-slate-400">Optional — choose one to save with this game.</p>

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
                  ? 'rounded-xl border border-teal-400 bg-teal-500/15 px-3 py-2.5 text-sm font-semibold text-teal-200'
                  : 'rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50'
              }
            >
              {option}
            </button>
          )
        })}
      </div>

      <div className="mt-2 min-h-4 text-xs" aria-live="polite">
        {!sessionId && <p className="text-slate-500">Available once your result is saved.</p>}
        {sessionId && status === 'saved' && (
          <p className="text-teal-300">Reflection saved with this game.</p>
        )}
        {status === 'error' && <p className="text-amber-300">{error}</p>}
      </div>
    </div>
  )
}

export default ReflectionQuestion
