import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import BreathingPause from '../components/BreathingPause'
import { CalmMathDemo } from '../components/GameDemos'
import HowToPlay from '../components/HowToPlay'
import PixelSparkle from '../components/PixelSparkle'
import ReflectionQuestion from '../components/ReflectionQuestion'
import TimerRunner from '../components/TimerRunner'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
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
  return (
    <HowToPlay
      area="patience"
      accent="#E26A00"
      eyebrow="Calm Math Sprint"
      titleKey="calmMath.intro.title"
      stepKeys={['calmMath.how.1', 'calmMath.how.2', 'calmMath.how.3']}
      demo={<CalmMathDemo />}
      onStart={onStart}
      onClose={() => window.location.assign('/home')}
    />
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
    <section className="np-card mt-4 p-5 text-center sm:p-6">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[var(--tc-plum)]"><PixelSparkle className="h-5 w-5" /> {t('game.complete.calm-math')}</p>
      <h1 className="mt-2 text-3xl font-semibold text-[var(--tc-charcoal)]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[var(--tc-muted)]">{getKindMessage(state.accuracy, t)}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">{state.accuracy}%</p>
        </div>
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">{state.bestLevel}</p>
        </div>
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.time')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">{state.durationSec}s</p>
        </div>
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.pauses')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">{state.pauses}</p>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        {saveStatus === 'saving' && (
          <p className="text-sm text-[var(--tc-muted)]">{t('common.savingResult')}</p>
        )}
        {saveStatus === 'saved' && (
          <p className="text-sm text-[var(--tc-plum)]">{t('common.resultSaved')}</p>
        )}
        {saveStatus === 'error' && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-[#8B2E2E]">
              {t('common.couldNotSave')}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-2 text-sm font-medium text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]"
            >
              {t('common.tryAgain')}
            </button>
          </div>
        )}
      </div>

      <ReflectionQuestion sessionId={sessionId} />

      <Link
        to="/home"
        className="mt-6 block w-full rounded-xl bg-[var(--tc-plum)] px-4 py-4 text-center text-lg font-semibold text-white transition hover:bg-[var(--tc-plum-deep)]"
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
    if (state.phase !== 'feedback') return
    if (state.feedback === 'correct') playSound('correct')
    else if (state.feedback === 'wrong' || state.feedback === 'timeout') playSound('wrong')
  }, [state.phase, state.index, state.feedback])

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
    <main className="tc-game-screen tc-bg-calm-math min-h-dvh px-4 pb-4 pt-1 text-[var(--tc-charcoal)] sm:px-6 sm:pt-2">
      <div className="mx-auto w-full max-w-md lg:max-w-2xl">

        {state.phase === 'intro' && <Intro onStart={startGame} />}

        {state.phase === 'breathing' && (
          <BreathingPause
            seconds={BREATH_SECONDS}
            paused={infoOpen}
            recovery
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
          <section className="np-card tc-page-enter mt-4 p-4 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xl font-bold text-[var(--tc-plum)] sm:text-2xl">Calm Math Sprint</p>
                <h1 className="mt-1 text-2xl font-semibold text-[var(--tc-charcoal)]">
                  {t('common.questionOf', {
                    current: state.index + 1,
                    total: TOTAL_QUESTIONS,
                  })}
                </h1>
              </div>
              <div className="np-inset px-3.5 py-2 text-right">
                <p className="text-xs text-[var(--tc-muted)]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[var(--tc-plum)]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4">
              <TimerRunner
                progress={100 - timerPercent}
                accent="#E26A00"
                prize="star"
                feedback={state.phase === 'feedback' ? state.feedback : null}
                resetKey={state.index}
              />
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--tc-pale-sage)]">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    state.timeLeft <= 5 ? 'bg-[#FFB84D]' : 'bg-[var(--tc-plum)]'
                  }`}
                  style={{ width: `${timerPercent}%` }}
                />
              </div>
            </div>
            <p className="mt-1.5 text-right text-sm text-[var(--tc-faint)]">
              {t('calmMath.timeLeft', { seconds: state.timeLeft })}
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex min-h-8 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[var(--tc-plum)]">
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

            <div className="np-card mt-4 p-8 text-center">
              <p className="text-4xl font-semibold text-[var(--tc-charcoal)] sm:text-5xl">
                {state.question.text}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {state.question.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base = 'rounded-xl border px-4 py-5 text-2xl font-semibold transition'
                let look =
                  'border-[var(--tc-border)] bg-[var(--tc-cream)] text-[var(--tc-charcoal)] hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)] active:scale-95 cursor-pointer'

                if (answered && option === state.question.answer) {
                  look = 'border-[var(--tc-plum)] bg-[var(--tc-plum)] text-white'
                } else if (answered && option === state.selected) {
                  look = 'border-[#E3B8B8] bg-[#F7DADA] text-[#5B1E1E]'
                } else if (answered) {
                  look = 'border-[var(--tc-border)] bg-[var(--tc-white)] text-[#8AA096]'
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

            <p className="mt-5 text-center text-sm text-[var(--tc-muted)]">
              {t('calmMath.instruction')}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default CalmMath
