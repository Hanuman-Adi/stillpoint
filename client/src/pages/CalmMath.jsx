import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import BreathingPause from '../components/BreathingPause'
import { CalmMathDemo } from '../components/GameDemos'
import GameShell from '../components/GameShell'
import HowToPlay from '../components/HowToPlay'
import PixelSparkle from '../components/PixelSparkle'
import ReflectionQuestion from '../components/ReflectionQuestion'
import ProgressGraph from '../components/ProgressGraph'
import ResultCard from '../components/ResultCard'
import TimerCrystal from '../components/TimerCrystal'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
import { resetBreathingBreak } from '../gameBreathingBreaks'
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

function ResultScreen({ state, saveStatus, onRetry, sessionId, onPlayAgain }) {
  return (
    <ResultCard
      gameId="calm-math"
      score={state.accuracy}
      level={state.bestLevel}
      durationSec={state.durationSec}
      pauses={state.pauses}
      sessionId={sessionId}
      saveStatus={saveStatus}
      onRetry={onRetry}
      onPlayAgain={onPlayAgain}
    />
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
    resetBreathingBreak(GAME_ID)
    dispatch({ type: 'START_GAME', now: Date.now() })
  }

  const isPlaying = state.phase === 'question' || state.phase === 'feedback'
  const timerPercent = (state.timeLeft / QUESTION_SECONDS) * 100

  return (
    <GameShell
      title="Calm Math Sprint"
      round={`${Math.min(state.index + 1, TOTAL_QUESTIONS)}/${TOTAL_QUESTIONS}`}
      score={state.correct}
      roundLabel={t('revArrow.trial')}
      scoreLabel={t('revArrow.score')}
      className="tc-bg-calm-math px-4 text-[var(--tc-charcoal)] sm:px-6"
      animal="owl"
      animalPaused={isPlaying || state.phase === 'breathing' || infoOpen}
    >
        {state.phase === 'intro' && <Intro onStart={startGame} />}

        {state.phase === 'breathing' && (
          <BreathingPause
            seconds={BREATH_SECONDS}
            paused={infoOpen}
            recovery
            gameId={GAME_ID}
            onDone={(completed) => dispatch({ type: 'END_BREATHING', completed })}
          />
        )}

        {state.phase === 'result' && (
          <ResultScreen
            state={state}
            saveStatus={saveStatus}
            onRetry={saveResult}
            sessionId={sessionId}
            onPlayAgain={startGame}
          />
        )}

        {isPlaying && (
          <section className="np-card game-shell-content tc-page-enter p-4 sm:p-6">
            <div className="mt-4">
              <TimerCrystal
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
            <div className="mt-1.5 flex justify-between text-sm text-[var(--tc-faint)]">
              <span>{t('common.level')} {state.level}</span>
              <span>{t('calmMath.timeLeft', { seconds: state.timeLeft })}</span>
            </div>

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
    </GameShell>
  )
}

export default CalmMath
