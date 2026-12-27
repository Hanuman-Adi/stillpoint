import { useEffect, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import {
  BREATH_SECONDS,
  createSequence,
  GAME_ID,
  initialPatternRecallState,
  INTRO_SECONDS,
  patternRecallReducer,
  START_LEVEL,
  TOTAL_ROUNDS,
} from '../games/patternRecallLogic'

const FLASH_MS = 500
const GAP_MS = 220
const FEEDBACK_MS = 900

function HowToPlay({ onStart, paused }) {
  const [secondsLeft, setSecondsLeft] = useState(INTRO_SECONDS)

  useEffect(() => {
    if (paused || secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft, paused])

  const ready = secondsLeft <= 0
  const progress = ((INTRO_SECONDS - secondsLeft) / INTRO_SECONDS) * 100

  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
          Pattern Recall
        </p>
        <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">
          {ready ? 'Ready' : `${secondsLeft}s`}
        </span>
      </div>

      <h1 className="mt-3 text-3xl font-semibold tracking-tight">How to play</h1>

      <ul className="mt-5 space-y-4 text-base leading-7 text-slate-300">
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-sm font-semibold text-teal-300">
            1
          </span>
          <span>Watch the 3×3 tiles flash in a pattern.</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-sm font-semibold text-teal-300">
            2
          </span>
          <span>Tap the tiles in the same order.</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-sm font-semibold text-teal-300">
            3
          </span>
          <span>A session has 8 rounds. Three wins in a row makes the pattern longer.</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-sm font-semibold text-teal-300">
            4
          </span>
          <span>If a breathing pause is offered, take a slow breath or skip it.</span>
        </li>
      </ul>

      <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-teal-500 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {ready ? 'Start game' : `Start game (${secondsLeft}s)`}
      </button>
      <p className="mt-3 text-center text-sm text-slate-500">
        {ready
          ? "You're ready when you are."
          : 'Read through the steps while the countdown finishes.'}
      </p>
    </section>
  )
}

function getKindMessage(accuracy) {
  if (accuracy >= 75) return 'Beautiful focus! You stayed steady and finished strong.'
  if (accuracy >= 50) return 'Lovely effort. Every round is building your focus.'
  return 'You showed up and kept going. That is what matters most.'
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl sm:p-8">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Pattern Recall complete
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">A wonderful session</h1>
      <p className="mt-3 text-base leading-7 text-slate-300">
        {getKindMessage(state.accuracy)}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
            Accuracy
          </p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">
            {Math.round(state.accuracy)}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
            Best level
          </p>
          <p className="mt-1 text-3xl font-semibold text-teal-300">{state.bestLevel}</p>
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

function PatternRecall() {
  const navigate = useNavigate()
  const [state, dispatch] = useReducer(patternRecallReducer, initialPatternRecallState)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const savedRef = useRef(false)

  useEffect(() => {
    if (infoOpen || state.phase !== 'showing') return

    if (state.sequence.length === 0) {
      dispatch({ type: 'LOAD_SEQUENCE', sequence: createSequence(state.level) })
      return
    }

    const timers = []
    const sequence = state.sequence
    let step = 0

    function showNext() {
      if (step >= sequence.length) {
        dispatch({ type: 'BEGIN_INPUT' })
        return
      }

      dispatch({ type: 'SET_FLASH_INDEX', index: step })
      timers.push(
        setTimeout(() => {
          dispatch({ type: 'SET_FLASH_INDEX', index: -1 })
          step += 1
          timers.push(setTimeout(showNext, GAP_MS))
        }, FLASH_MS),
      )
    }

    showNext()
    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [state.phase, state.sequence, state.level, infoOpen])

  useEffect(() => {
    if (infoOpen || state.phase !== 'feedback') return
    const timer = setTimeout(() => {
      dispatch({ type: 'RESOLVE_ROUND', now: Date.now() })
    }, FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [state.phase, state.round, infoOpen])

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
    dispatch({
      type: 'START_GAME',
      sequence: createSequence(START_LEVEL),
      now: Date.now(),
    })
  }

  function tileClasses(tile) {
    const base = 'aspect-square rounded-2xl border transition duration-150'
    const flashing = state.phase === 'showing' && state.flashIndex >= 0 && state.sequence[state.flashIndex] === tile

    if (flashing) {
      return `${base} scale-105 border-teal-200 bg-teal-400 shadow-[0_0_28px_rgba(45,212,191,0.55)]`
    }

    if (state.phase === 'feedback' && state.selectedTile === tile) {
      if (state.feedback === 'wrong') return `${base} border-rose-300 bg-rose-400/80`
      if (state.feedback === 'correct') return `${base} border-teal-200 bg-teal-300`
    }

    if (state.phase === 'input') {
      return `${base} cursor-pointer border-slate-700 bg-slate-800 hover:border-slate-500 hover:bg-slate-700 active:scale-95`
    }

    return `${base} border-slate-700 bg-slate-800`
  }

  const isPlaying =
    state.phase === 'showing' || state.phase === 'input' || state.phase === 'feedback'

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader researchId="pattern-recall" onInfoOpenChange={setInfoOpen} />

        {state.phase === 'intro' && <HowToPlay onStart={startGame} paused={infoOpen} />}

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
                  Pattern Recall
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                  Round {state.round} of {TOTAL_ROUNDS}
                </h1>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-right">
                <p className="text-xs uppercase tracking-wider text-slate-500">Level</p>
                <p className="text-xl font-semibold text-teal-300">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_ROUNDS }, (_, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${
                    index < state.round ? 'bg-teal-500' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            <div
              role="status"
              aria-live="polite"
              className="mt-6 flex min-h-12 items-center justify-center text-center"
            >
              {state.phase === 'showing' && (
                <p className="text-lg font-medium text-teal-300">Watch the pattern...</p>
              )}
              {state.phase === 'input' && (
                <p className="text-lg font-medium text-slate-100">
                  Your turn — repeat the pattern.
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-teal-300">Nice! You got it.</p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-lg font-medium text-amber-300">
                  Not quite — that's okay.
                </p>
              )}
            </div>

            <div className="mx-auto mt-5 grid max-w-xs grid-cols-3 gap-3 sm:max-w-sm">
              {Array.from({ length: 9 }, (_, tile) => {
                const flashing =
                  state.phase === 'showing' &&
                  state.flashIndex >= 0 &&
                  state.sequence[state.flashIndex] === tile

                return (
                  <button
                    key={tile}
                    type="button"
                    aria-label={`Tile ${tile + 1}`}
                    data-tile={tile}
                    data-flash={flashing ? 'true' : 'false'}
                    disabled={state.phase !== 'input'}
                    onClick={() => dispatch({ type: 'PRESS_TILE', tile })}
                    className={tileClasses(tile)}
                  />
                )
              })}
            </div>

            <p className="mt-5 text-center text-sm text-slate-500">
              {state.phase === 'showing' && 'Watch all the tiles before tapping.'}
              {state.phase === 'input' && `Tap ${state.level} tiles in the same order.`}
              {state.phase === 'feedback' && 'Take your time.'}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default PatternRecall
