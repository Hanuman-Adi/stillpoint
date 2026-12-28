import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import PixelSparkle from '../components/PixelSparkle'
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
    <section className="np-card mt-8 p-6 sm:p-8">
      <p className="px-font text-[10px] text-[#5B4BCF]">Calm Math Sprint</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45]">{t('calmMath.intro.title')}</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-[#565C7E]">
        <li>{t('calmMath.intro.1')}</li>
        <li>{t('calmMath.intro.2')}</li>
        <li>{t('game.rules.threeUp')}</li>
      </ul>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-[#5B4BCF] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[#4A3CB8]"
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
    <section className="np-card mt-8 p-6 text-center sm:p-8">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#5B4BCF]"><PixelSparkle className="h-5 w-5" /> {t('game.complete.calm-math')}</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[#565C7E]">{getKindMessage(state.accuracy, t)}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">{state.accuracy}%</p>
        </div>
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">{state.bestLevel}</p>
        </div>
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.time')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">{state.durationSec}s</p>
        </div>
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.pauses')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">{state.pauses}</p>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        {saveStatus === 'saving' && (
          <p className="text-sm text-[#565C7E]">{t('common.savingResult')}</p>
        )}
        {saveStatus === 'saved' && (
          <p className="text-sm text-[#5B4BCF]">{t('common.resultSaved')}</p>
        )}
        {saveStatus === 'error' && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-[#8B2E2E]">
              {t('common.couldNotSave')}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-[#B9C3D8] bg-[#DCE3F0] px-4 py-2 text-sm font-medium text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
            >
              {t('common.tryAgain')}
            </button>
          </div>
        )}
      </div>

      <ReflectionQuestion sessionId={sessionId} />

      <Link
        to="/home"
        className="mt-6 block w-full rounded-xl bg-[#5B4BCF] px-4 py-4 text-center text-lg font-semibold text-white transition hover:bg-[#4A3CB8]"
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
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12">
      <div className="mx-auto w-full max-w-md lg:max-w-2xl">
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
                <p className="px-font text-[10px] text-[#5B4BCF]">Calm Math Sprint</p>
                <h1 className="mt-1 text-2xl font-semibold text-[#2B2F45]">
                  {t('common.questionOf', {
                    current: state.index + 1,
                    total: TOTAL_QUESTIONS,
                  })}
                </h1>
              </div>
              <div className="np-inset px-3.5 py-2 text-right">
                <p className="text-xs text-[#565C7E]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[#5B4BCF]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#C9D4E8]">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  state.timeLeft <= 5 ? 'bg-[#FFB84D]' : 'bg-[#5B4BCF]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-right text-sm text-[#8A90AC]">
              {t('calmMath.timeLeft', { seconds: state.timeLeft })}
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex min-h-8 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[#5B4BCF]">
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
              <p className="text-4xl font-semibold text-[#2B2F45] sm:text-5xl">
                {state.question.text}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {state.question.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base = 'rounded-xl border px-4 py-5 text-2xl font-semibold transition'
                let look =
                  'border-[#B9C3D8] bg-[#DCE3F0] text-[#2B2F45] hover:border-[#5B4BCF] hover:bg-[#F4F7FD] active:scale-95 cursor-pointer'

                if (answered && option === state.question.answer) {
                  look = 'border-[#5B4BCF] bg-[#5B4BCF] text-white'
                } else if (answered && option === state.selected) {
                  look = 'border-[#E3B8B8] bg-[#F7DADA] text-[#5B1E1E]'
                } else if (answered) {
                  look = 'border-[#B9C3D8] bg-[#F4F7FD] text-[#8AA096]'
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

            <p className="mt-5 text-center text-sm text-[#565C7E]">
              {t('calmMath.instruction')}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default CalmMath
