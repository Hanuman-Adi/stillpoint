import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import {
  BREATH_SECONDS,
  COLOUR_HEX,
  COLOUR_NAMES,
  colourFocusReducer,
  GAME_ID,
  initialColourFocusState,
  QUESTION_HOLD_MS,
  roundSeconds,
  TOTAL_ROUNDS,
} from '../games/colourFocusLogic'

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
  const isInk = question === 'ink'
  return (
    <div
      className={`tc-banner-pop flex w-full items-center justify-center gap-2 rounded-xl border-2 px-2 py-2 text-center text-[24px] font-extrabold uppercase leading-[1.08] sm:px-4 sm:py-3 sm:text-[32px] ${
        isInk
          ? 'border-teal-400 bg-teal-500/15 text-teal-200'
          : 'border-amber-400 bg-amber-500/15 text-amber-200'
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
            TAP THE{' '}
            <strong className="font-black text-white underline decoration-4 underline-offset-2">
              INK
            </strong>{' '}
            COLOUR
          </>
        ) : (
          <>
            TAP WHAT THE WORD{' '}
            <strong className="font-black text-white underline decoration-4 underline-offset-2">
              SAYS
            </strong>
          </>
        )}
      </span>
    </div>
  )
}

function Intro({ onStart }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Colour Focus
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Trust the ink, not the word</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-slate-300">
        <li>
          A colour word appears in a different ink colour. Follow the banner: tap the{' '}
          <span className="font-semibold text-teal-300">ink colour</span>, or from level 2 tap
          the colour the word names.
        </li>
        <li>
          20 rounds. Level 1 has four colours and 6s, level 2 adds orange and purple with
          5.5s, level 3 uses six similar shades with 4.5s per round.
        </li>
        <li>Three correct in a row moves you up. Two wrong in a row offers a slow breath.</li>
      </ul>
      <button
        type="button"
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
      >
        Start game
      </button>
    </section>
  )
}

function getKindMessage(accuracy) {
  if (accuracy >= 75) return 'Steady eyes, calm mind. Lovely session.'
  if (accuracy >= 50) return 'Good effort. Each round is training your focus.'
  return 'You stayed with it. That is what matters most.'
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Colour Focus complete
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">A wonderful session</h1>
      <p className="mt-3 text-base leading-7 text-slate-300">{getKindMessage(state.accuracy)}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">Accuracy</p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">{state.accuracy}%</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">Best level</p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">{state.bestLevel}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">Time</p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">{state.durationSec}s</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">Pauses</p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">{state.pauses}</p>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        {saveStatus === 'saving' && (
          <p className="text-sm text-slate-400">Saving your result...</p>
        )}
        {saveStatus === 'saved' && <p className="text-sm text-teal-300">Result saved.</p>}
        {saveStatus === 'error' && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-amber-300">
              We couldn't save your result.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Try again
            </button>
          </div>
        )}
      </div>

      <ReflectionQuestion sessionId={sessionId} />

      <Link
        to="/home"
        className="mt-6 block w-full rounded-xl bg-teal-500 px-4 py-4 text-center text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
      >
        Back to home
      </Link>
    </section>
  )
}

function ColourFocus() {
  const navigate = useNavigate()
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
          ? 'flex h-[100dvh] flex-col overflow-hidden bg-slate-950 px-5 py-3 text-slate-100 sm:py-6'
          : 'min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12'
      }
    >
      <div
        className={
          isPlaying
            ? 'mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col'
            : 'mx-auto w-full max-w-md'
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
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Colour Focus
                </p>
                <h1 className="mt-0.5 text-xl font-semibold tracking-tight sm:mt-1 sm:text-2xl">
                  Round {state.index + 1} of {TOTAL_ROUNDS}
                </h1>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-right sm:px-3.5 sm:py-2">
                <p className="text-xs uppercase tracking-wider text-slate-500">Level</p>
                <p className="text-lg font-semibold text-teal-300 sm:text-xl">{state.level}</p>
              </div>
            </div>

            <div className="mt-3 h-2 shrink-0 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  state.timeLeft <= 2 ? 'bg-amber-400' : 'bg-teal-500'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1 shrink-0 text-right text-xs text-slate-500 sm:text-sm">
              {state.timeLeft}s left ({levelSeconds}s at this level)
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-1.5 flex h-7 shrink-0 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-base font-medium text-teal-300 sm:text-lg">
                  Correct! Well done.
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-base font-medium text-amber-300 sm:text-lg">
                  Not this time — take it gently.
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'timeout' && (
                <p className="text-base font-medium text-amber-300 sm:text-lg">
                  Time's up. Moving on.
                </p>
              )}
            </div>

            <div className="mt-2 flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-3 text-center shadow-xl sm:p-6">
              <InstructionBanner key={state.round.question} question={state.round.question} />
              <p
                className="mt-3 text-4xl font-bold uppercase tracking-wide sm:mt-4 sm:text-6xl"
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
                  'flex min-h-16 items-center justify-center rounded-xl border-2 bg-slate-800 p-2 transition sm:min-h-20 sm:p-3'
                let look =
                  'cursor-pointer border-slate-700 hover:border-slate-400 hover:bg-slate-700 active:scale-95'

                if (answered && option === state.round.answer) {
                  look = 'border-teal-300'
                } else if (answered && option === state.selected) {
                  look = 'border-rose-400'
                } else if (answered) {
                  look = 'border-slate-800 opacity-40'
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    aria-label={COLOUR_NAMES[option]}
                    onClick={() => dispatch({ type: 'ANSWER', option })}
                    className={`${base} ${look}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-11 w-11 rounded-2xl border border-slate-950/30 shadow-inner sm:h-14 sm:w-14"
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
