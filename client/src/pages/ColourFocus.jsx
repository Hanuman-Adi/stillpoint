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
  roundSeconds,
  TOTAL_ROUNDS,
} from '../games/colourFocusLogic'

const FEEDBACK_MS = 900
const TIMER_TICK_MS = 500
const TIMER_TICK_SECONDS = 0.5

function Intro({ onStart }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Colour Focus
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Trust the ink, not the word</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-slate-300">
        <li>
          A colour word appears in a different ink colour. Tap the{' '}
          <span className="font-semibold text-teal-300">ink colour</span> — not the word.
        </li>
        <li>
          20 rounds. Level 1 has four colours and 6s, level 2 adds orange and purple with
          4.5s, level 3 uses six similar shades with 3.5s per round.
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
  const savedRef = useRef(false)

  useEffect(() => {
    if (infoOpen || state.phase !== 'question') return
    const timer = setTimeout(
      () => dispatch({ type: 'TICK', seconds: TIMER_TICK_SECONDS }),
      TIMER_TICK_MS,
    )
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
  const levelSeconds = roundSeconds(state.level)
  const timerPercent = (state.timeLeft / levelSeconds) * 100

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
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
          <section className="mt-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Colour Focus
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  Round {state.index + 1} of {TOTAL_ROUNDS}
                </h1>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-right">
                <p className="text-xs uppercase tracking-wider text-slate-500">Level</p>
                <p className="text-xl font-semibold text-teal-300">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  state.timeLeft <= 2 ? 'bg-amber-400' : 'bg-teal-500'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-right text-sm text-slate-500">
              {state.timeLeft}s left ({levelSeconds}s at this level)
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex min-h-8 items-center justify-center text-center"
            >
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-teal-300">Correct! Well done.</p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-lg font-medium text-amber-300">
                  Not this time — take it gently.
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'timeout' && (
                <p className="text-lg font-medium text-amber-300">Time's up. Moving on.</p>
              )}
            </div>

            <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-xl">
              <p
                className="text-5xl font-bold uppercase tracking-wide sm:text-6xl"
                style={{ color: COLOUR_HEX[state.round.ink] }}
              >
                {state.round.word}
              </p>
              <p className="mt-3 text-sm text-slate-400">
                Tap the colour of the ink — ignore what the word says.
              </p>
            </div>

            <div
              className={`mt-5 grid gap-3 ${
                state.round.options.length > 4 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {state.round.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base =
                  'flex min-h-20 items-center justify-center rounded-xl border-2 p-4 transition'
                let look =
                  'cursor-pointer border-slate-700 bg-slate-800 hover:border-slate-400 hover:bg-slate-700 active:scale-95'

                if (answered && option === state.round.answer) {
                  look = 'border-teal-300 bg-teal-300/15'
                } else if (answered && option === state.selected) {
                  look = 'border-rose-400 bg-rose-400/15'
                } else if (answered) {
                  look = 'border-slate-800 bg-slate-900 opacity-40'
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={answered}
                    onClick={() => dispatch({ type: 'ANSWER', option })}
                    className={`${base} ${look}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-12 w-12 rounded-2xl border border-slate-950/30 shadow-inner"
                      style={{ backgroundColor: COLOUR_HEX[option] }}
                    />
                    <span className="sr-only">{COLOUR_NAMES[option]}</span>
                  </button>
                )
              })}
            </div>

            <p className="mt-5 text-center text-sm text-slate-500">
              Three in a row moves you up a level — and the timer gets shorter.
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default ColourFocus
