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
  COLOUR_HEX,
  colourFocusReducer,
  GAME_ID,
  initialColourFocusState,
  QUESTION_HOLD_MS,
  roundSeconds,
  TOTAL_ROUNDS,
} from '../games/colourFocusLogic'
import { useLanguage } from '../LanguageContext'

const FEEDBACK_MS = 900
const TIMER_TICK_MS = 500
const TIMER_TICK_SECONDS = 0.5

const BANNER_CSS = `
@keyframes tc-banner-pop {
  0% { opacity: 0.25; transform: scale(0.95); }
  60% { opacity: 1; transform: scale(1.035); }
  100% { opacity: 1; transform: scale(1); }
}
.tc-banner-pop { animation: tc-banner-pop 550ms ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .tc-banner-pop { animation: none; }
}
`

function PaintbrushIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.5 4.5 19.5 9.5" />
      <path d="M17 2.8a2.1 2.1 0 0 1 3 0l1.2 1.2a2.1 2.1 0 0 1 0 3L9.5 18.7 4 20l1.3-5.5L17 2.8Z" />
    </svg>
  )
}

function TextIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 7V4h14v3" />
      <path d="M12 4v16" />
      <path d="M9 20h6" />
    </svg>
  )
}

function InstructionBanner({ question }) {
  const { t } = useLanguage()
  const isInk = question === 'ink'
  return (
    <div
      className={`tc-banner-pop flex w-full items-center justify-center gap-2 rounded-xl border-2 px-2 py-2 text-center text-[22px] font-extrabold leading-[1.15] sm:px-4 sm:py-3 sm:text-[28px] ${
        isInk
          ? 'border-[#5B4BCF] bg-[#F4F7FD] text-[#2B2F45]'
          : 'border-[#FFB84D] bg-[#F4F7FD] text-[#2B2F45]'
      }`}
    >
      {isInk ? (
        <PaintbrushIcon className="h-6 w-6 shrink-0 sm:h-8 sm:w-8" />
      ) : (
        <TextIcon className="h-6 w-6 shrink-0 sm:h-8 sm:w-8" />
      )}
      <span>
        {isInk ? (
          <>
            {t('colour.banner.ink.pre')}
            <strong className="font-black underline decoration-4 underline-offset-2">
              {t('colour.banner.ink.em')}
            </strong>
            {t('colour.banner.ink.post')}
          </>
        ) : (
          <>
            {t('colour.banner.word.pre')}
            <strong className="font-black underline decoration-4 underline-offset-2">
              {t('colour.banner.word.em')}
            </strong>
            {t('colour.banner.word.post')}
          </>
        )}
      </span>
    </div>
  )
}

function Intro({ onStart }) {
  const { t } = useLanguage()

  return (
    <section className="np-card mt-8 p-6 sm:p-8">
      <p className="px-font text-[10px] text-[#5B4BCF]">Colour Focus</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45]">{t('colour.intro.title')}</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-[#565C7E]">
        <li>{t('colour.intro.1')}</li>
        <li>{t('colour.intro.2')}</li>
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
  if (accuracy >= 75) return t('colour.kind.high')
  if (accuracy >= 50) return t('colour.kind.mid')
  return t('colour.kind.low')
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  const { t } = useLanguage()

  return (
    <section className="np-card mt-8 p-6 text-center sm:p-8">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#5B4BCF]"><PixelSparkle className="h-5 w-5" /> {t('game.complete.colour-focus')}</p>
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

function ColourFocus() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [state, dispatch] = useReducer(colourFocusReducer, initialColourFocusState)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [holdUntil, setHoldUntil] = useState(0)
  const savedRef = useRef(false)
  const lastQuestionRef = useRef(null)
  const roundQuestion = state.round?.question ?? null

  // When the question type changes, pause the countdown for 0.7s so the
  // updated banner can be read. The banner itself remounts with a brief
  // CSS animation because it is keyed by the question type.
  useEffect(() => {
    if (state.phase !== 'question' || !roundQuestion) return
    const previous = lastQuestionRef.current
    lastQuestionRef.current = roundQuestion
    if (previous !== null && previous !== roundQuestion) {
      setHoldUntil(Date.now() + QUESTION_HOLD_MS)
    } else {
      setHoldUntil(0)
    }
  }, [state.phase, state.index, roundQuestion])

  useEffect(() => {
    if (infoOpen || state.phase !== 'question') return
    const holdRemaining = Math.max(0, holdUntil - Date.now())
    if (holdRemaining > 0) {
      const timer = setTimeout(() => setHoldUntil(0), holdRemaining)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(
      () => dispatch({ type: 'TICK', seconds: TIMER_TICK_SECONDS }),
      TIMER_TICK_MS,
    )
    return () => clearTimeout(timer)
  }, [state.phase, state.timeLeft, state.index, infoOpen, holdUntil])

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
  const levelSeconds = roundSeconds(state.level)
  const timerPercent = (state.timeLeft / levelSeconds) * 100

  return (
    <main
      className={
        isPlaying
          ? 'flex h-[100dvh] flex-col overflow-hidden bg-[#DCE3F0] px-5 py-3 text-[#2B2F45] sm:py-6'
          : 'min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12'
      }
    >
      <div
        className={
          isPlaying
            ? 'mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col lg:max-w-2xl'
            : 'mx-auto w-full max-w-md lg:max-w-2xl'
        }
      >
        <AppHeader researchId="colour-focus" onInfoOpenChange={setInfoOpen} />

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

        {isPlaying && state.round && (
          <section className="mt-3 flex min-h-0 flex-1 flex-col">
            <style>{BANNER_CSS}</style>
            <div className="flex shrink-0 items-end justify-between gap-4">
              <div>
                <p className="px-font text-[10px] text-[#5B4BCF]">Colour Focus</p>
                <h1 className="mt-0.5 text-xl font-semibold text-[#2B2F45] sm:mt-1 sm:text-2xl">
                  {t('common.roundOf', {
                    current: state.index + 1,
                    total: TOTAL_ROUNDS,
                  })}
                </h1>
              </div>
              <div className="np-inset px-3 py-1.5 text-right sm:px-3.5 sm:py-2">
                <p className="text-xs text-[#565C7E]">{t('common.level')}</p>
                <p className="text-lg font-semibold text-[#5B4BCF] sm:text-xl">{state.level}</p>
              </div>
            </div>

            <div className="mt-3 h-2 shrink-0 overflow-hidden rounded-full bg-[#C9D4E8]">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  state.timeLeft <= 2 ? 'bg-[#FFB84D]' : 'bg-[#5B4BCF]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1 shrink-0 text-right text-xs text-[#8A90AC] sm:text-sm">
              {t('colour.timeLeft', { seconds: state.timeLeft, level: levelSeconds })}
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-1.5 flex h-7 shrink-0 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-base font-medium text-[#5B4BCF] sm:text-lg">
                  {t('game.feedback.correct')}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-base font-medium text-[#8B2E2E] sm:text-lg">
                  {t('game.feedback.wrong')}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'timeout' && (
                <p className="text-base font-medium text-[#7A5210] sm:text-lg">
                  {t('game.feedback.timeout')}
                </p>
              )}
            </div>

            <div className="np-inset mt-2 flex min-h-0 flex-1 flex-col items-center justify-center p-3 text-center sm:p-6">
              <InstructionBanner key={state.round.question} question={state.round.question} />
              <p
                className="mt-3 text-4xl font-bold sm:mt-4 sm:text-6xl"
                style={{ color: COLOUR_HEX[state.round.ink] }}
              >
                {state.round.word}
              </p>
            </div>

            <div
              className={`mt-3 grid shrink-0 gap-2 sm:gap-3 ${
                state.round.options.length > 4 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {state.round.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base =
                  'flex min-h-16 items-center justify-center rounded-xl border-2 bg-[#DCE3F0] p-2 transition sm:min-h-20 sm:p-3'
                let look =
                  'cursor-pointer border-[#B9C3D8] hover:border-[#5B4BCF] hover:bg-[#F4F7FD] active:scale-95'

                if (answered && option === state.round.answer) {
                  look = 'border-[#5B4BCF] bg-[#F4F7FD]'
                } else if (answered && option === state.round.selected) {
                  look = 'border-[#C66A6A] bg-[#FDF0F0]'
                } else if (answered) {
                  look = 'border-[#B9C3D8] opacity-40'
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    aria-label={t(`colour.name.${option}`)}
                    onClick={() => dispatch({ type: 'ANSWER', option })}
                    className={`${base} ${look}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-11 w-11 rounded-2xl border border-black/10 shadow-inner sm:h-14 sm:w-14"
                      style={{ backgroundColor: COLOUR_HEX[option] }}
                    />
                  </button>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ColourFocus
