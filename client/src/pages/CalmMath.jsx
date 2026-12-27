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

const FEEDBACK_MS = 900

function Intro({ onStart }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Calm Math Sprint
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Ten quick sums</h1>
      <ul className="mt-5 space-y-3 text-base leading-7 text-slate-300">
        <li>10 questions, 4 choices each, 15 seconds per question.</li>
        <li>Level 1 is add and subtract, level 2 multiply and divide, level 3 two steps in the right order.</li>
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
  if (accuracy >= 75) return 'Steady mind, sharp sums. Lovely session.'
  if (accuracy >= 50) return 'Good effort. Each question is building your calm.'
  return 'You stayed with it. That is what matters most.'
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Calm Math Sprint complete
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

function CalmMath() {
  const navigate = useNavigate()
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
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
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
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Calm Math Sprint
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  Question {state.index + 1} of {TOTAL_QUESTIONS}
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
                  state.timeLeft <= 5 ? 'bg-amber-400' : 'bg-teal-500'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-right text-sm text-slate-500">
              {state.timeLeft}s left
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
              <p className="text-4xl font-semibold tracking-tight text-slate-100 sm:text-5xl">
                {state.question.text}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {state.question.options.map((option) => {
                const answered = state.phase === 'feedback'
                const base = 'rounded-xl border px-4 py-5 text-2xl font-semibold transition'
                let look =
                  'border-slate-700 bg-slate-800 text-slate-100 hover:border-slate-500 hover:bg-slate-700 active:scale-95 cursor-pointer'

                if (answered && option === state.question.answer) {
                  look = 'border-teal-300 bg-teal-300 text-slate-950'
                } else if (answered && option === state.selected) {
                  look = 'border-rose-300 bg-rose-400/80 text-slate-950'
                } else if (answered) {
                  look = 'border-slate-800 bg-slate-900 text-slate-500'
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

            <p className="mt-5 text-center text-sm text-slate-500">
              Pick the answer. Three in a row moves you up a level.
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default CalmMath
