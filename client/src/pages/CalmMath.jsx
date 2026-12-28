import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import {
  BREATH_SECONDS,
  calmMathReducer,
  GAME_ID,
  initialCalmMathState,
  QUESTION_SECONDS,
  TOTAL_QUESTIONS,
} from '../games/calmMathLogic'
import { useLanguage } from '../LanguageContext'

const FEEDBACK_MS = 900

function Intro({ onStart }) {
  const { t } = useLanguage()

  return (
    <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
      <p className="text-sm font-semibold text-[#2E7D5B]">Calm Math Sprint</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#18392B]">{t('calmMath.intro.title')}</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-[#3C5A4B]">
        <li>{t('calmMath.intro.1')}</li>
        <li>{t('calmMath.intro.2')}</li>
        <li>{t('game.rules.threeUp')}</li>
      </ul>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-[#2E7D5B] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[#25684B]"
      >
        {t('game.start')}
      </button>
    </section>
  )
}

function getKindMessage(accuracy, t) {
  if (accuracy >= 75) return t('calmMath.kind.high')
  if (accuracy >= 50) return t('calmMath.kind.mid')
  return t('calmMath.kind.low')
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  const { t } = useLanguage()

  return (
    <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-center text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
      <p className="text-sm font-semibold text-[#2E7D5B]">{t('game.complete.calm-math')}</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#18392B]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[#3C5A4B]">{getKindMessage(state.accuracy, t)}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">{state.accuracy}%</p>
        </div>
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">{state.bestLevel}</p>
        </div>
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.time')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">{state.durationSec}s</p>
        </div>
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.pauses')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">{state.pauses}</p>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        {saveStatus === 'saving' && (
          <p className="text-sm text-[#5E7A6B]">{t('common.savingResult')}</p>
        )}
        {saveStatus === 'saved' && (
          <p className="text-sm text-[#2E7D5B]">{t('common.resultSaved')}</p>
        )}
        {saveStatus === 'error' && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-[#8B2E2E]">
              {t('common.couldNotSave')}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-[#CFE0D5] bg-white px-4 py-2 text-sm font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
            >
              {t('common.tryAgain')}
            </button>
          </div>
        )}
      </div>

      <ReflectionQuestion sessionId={sessionId} />

      <Link
        to="/home"
        className="mt-6 block w-full rounded-xl bg-[#2E7D5B] px-4 py-4 text-center text-lg font-semibold text-white transition hover:bg-[#25684B]"
      >
        {t('common.backToHome')}
      </Link>
    </section>
  )
}

function CalmMath() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [state, dispatch] = useReducer(calmMathReducer, initialCalmMathState)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const savedRef = useRef(false)

  useEffect(() => {
    if (infoOpen || state.phase !== 'question') return
    const timer = setTimeout(() => dispatch({ type: 'TICK' }), 1000)
    return () => clearTimeout(timer)
  }, [state.phase, state.timeLeft, state.index, infoOpen])

  useEffect(() => {
    if (infoOpen || state.phase !== 'feedback') return
    const timer = setTimeout(() => dispatch({ type: 'RESOLVE', now: Date.now() }), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [state.phase, state.index, infoOpen])

  async function saveResult() {
    if (savedRef.current) return
    savedRef.current = true
    setSaveStatus('saving')

    try {
      const data = await saveGameResult({
        game: GAME_ID,
        accuracy: state.accuracy,
        bestLevel: state.bestLevel,
        durationSec: state.durationSec,
        pauses: state.pauses,
      })
      setSessionId(data?.session?.id ?? null)
      setSaveStatus('saved')
    } catch (err) {
      if (err.status === 401) {
        clearToken()
        navigate('/login', { replace: true })
        return
      }
      savedRef.current = false
      setSaveStatus('error')
    }
  }

  useEffect(() => {
    if (state.phase === 'result' && !savedRef.current) {
      saveResult()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase])

  function startGame() {
    dispatch({ type: 'START_GAME', now: Date.now() })
  }

  const isPlaying = state.phase === 'question' || state.phase === 'feedback'
  const timerPercent = (state.timeLeft / QUESTION_SECONDS) * 100

  return (
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader researchId="calm-math" onInfoOpenChange={setInfoOpen} />

        {state.phase === 'intro' && <Intro onStart={startGame} />}

        {state.phase === 'breathing' && (
          <BreathingPause
            seconds={BREATH_SECONDS}
            paused={infoOpen}
            onDone={(completed) => dispatch({ type: 'END_BREATHING', completed })}
          />
        )}

        {state.phase === 'result' && (
          <ResultScreen
            state={state}
            saveStatus={saveStatus}
            onRetry={saveResult}
            sessionId={sessionId}
          />
        )}

        {isPlaying && (
          <section className="mt-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#2E7D5B]">Calm Math Sprint</p>
                <h1 className="mt-1 text-2xl font-semibold text-[#18392B]">
                  {t('common.questionOf', {
                    current: state.index + 1,
                    total: TOTAL_QUESTIONS,
                  })}
                </h1>
              </div>
              <div className="rounded-xl border border-[#DCE9DF] bg-white px-3.5 py-2 text-right">
                <p className="text-xs text-[#5E7A6B]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[#2E7D5B]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E3EEE6]">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  state.timeLeft <= 5 ? 'bg-[#F4B23E]' : 'bg-[#2E7D5B]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-right text-sm text-[#70897B]">
              {t('calmMath.timeLeft', { seconds: state.timeLeft })}
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex min-h-8 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[#2E7D5B]">
                  {t('game.feedback.correct')}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-lg font-medium text-[#8B2E2E]">
                  {t('game.feedback.wrong')}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'timeout' && (
                <p className="text-lg font-medium text-[#7A5210]">
                  {t('game.feedback.timeout')}
                </p>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-[#DCE9DF] bg-white p-8 text-center shadow-[0_10px_30px_rgba(24,57,43,0.06)]">
              <p className="text-4xl font-semibold text-[#18392B] sm:text-5xl">
                {state.question.text}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {state.question.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base = 'rounded-xl border px-4 py-5 text-2xl font-semibold transition'
                let look =
                  'border-[#CFE0D5] bg-white text-[#18392B] hover:border-[#2E7D5B] hover:bg-[#F1F8F3] active:scale-95 cursor-pointer'

                if (answered && option === state.question.answer) {
                  look = 'border-[#2E7D5B] bg-[#2E7D5B] text-white'
                } else if (answered && option === state.selected) {
                  look = 'border-[#E3B8B8] bg-[#F7DADA] text-[#5B1E1E]'
                } else if (answered) {
                  look = 'border-[#DCE9DF] bg-[#F8FBF8] text-[#8AA096]'
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    onClick={() => dispatch({ type: 'ANSWER', option })}
                    className={`${base} ${look}`}
                  >
                    {option}
                  </button>
                )
              })}
            </div>

            <p className="mt-5 text-center text-sm text-[#5E7A6B]">
              {t('calmMath.instruction')}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default CalmMath
