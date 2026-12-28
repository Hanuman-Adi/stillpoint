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
import { useLanguage } from '../LanguageContext'

const FLASH_MS = 500
const GAP_MS = 220
const FEEDBACK_MS = 900

function HowToPlay({ onStart, paused }) {
  const { t } = useLanguage()
  const [secondsLeft, setSecondsLeft] = useState(INTRO_SECONDS)

  useEffect(() => {
    if (paused || secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft, paused])

  const ready = secondsLeft <= 0
  const progress = ((INTRO_SECONDS - secondsLeft) / INTRO_SECONDS) * 100

  return (
    <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#2E7D5B]">Pattern Recall</p>
        <span className="rounded-full border border-[#CFE0D5] bg-[#F8FBF8] px-3 py-1 text-sm text-[#3C5A4B]">
          {ready ? t('pattern.ready') : `${secondsLeft}s`}
        </span>
      </div>

      <h1 className="mt-2 text-3xl font-semibold text-[#18392B]">{t('pattern.howToTitle')}</h1>

      <ul className="mt-5 space-y-4 text-base leading-7 text-[#3C5A4B]">
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF3ED] text-sm font-semibold text-[#2E7D5B]">
            1
          </span>
          <span>{t('pattern.howTo.1')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF3ED] text-sm font-semibold text-[#2E7D5B]">
            2
          </span>
          <span>{t('pattern.howTo.2')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF3ED] text-sm font-semibold text-[#2E7D5B]">
            3
          </span>
          <span>{t('pattern.howTo.3')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF3ED] text-sm font-semibold text-[#2E7D5B]">
            4
          </span>
          <span>{t('pattern.howTo.4')}</span>
        </li>
      </ul>

      <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#E3EEE6]">
        <div
          className="h-full rounded-full bg-[#2E7D5B] transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-[#2E7D5B] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[#25684B] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {ready ? t('game.start') : t('pattern.startCountdown', { seconds: secondsLeft })}
      </button>
      <p className="mt-3 text-center text-sm text-[#70897B]">
        {ready ? t('pattern.readyText') : t('pattern.countdownText')}
      </p>
    </section>
  )
}

function getKindMessage(accuracy, t) {
  if (accuracy >= 75) return t('pattern.kind.high')
  if (accuracy >= 50) return t('pattern.kind.mid')
  return t('pattern.kind.low')
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  const { t } = useLanguage()

  return (
    <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-center text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
      <p className="text-sm font-semibold text-[#2E7D5B]">{t('game.complete.pattern-recall')}</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#18392B]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[#3C5A4B]">
        {getKindMessage(state.accuracy, t)}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">
            {Math.round(state.accuracy)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
          <p className="text-xs font-medium text-[#5E7A6B]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">{state.bestLevel}</p>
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

function PatternRecall() {
  const navigate = useNavigate()
  const { t } = useLanguage()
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
    const flashing =
      state.phase === 'showing' &&
      state.flashIndex >= 0 &&
      state.sequence[state.flashIndex] === tile

    if (flashing) {
      return `${base} scale-105 border-[#2E7D5B] bg-[#F4B23E] shadow-[0_0_28px_rgba(46,125,91,0.35)]`
    }

    if (state.phase === 'feedback' && state.selectedTile === tile) {
      if (state.feedback === 'wrong') return `${base} border-[#C66A6A] bg-[#F7DADA]`
      if (state.feedback === 'correct') return `${base} border-[#2E7D5B] bg-[#EAF3ED]`
    }

    if (state.phase === 'input') {
      return `${base} cursor-pointer border-[#CFE0D5] bg-white hover:border-[#2E7D5B] hover:bg-[#F1F8F3] active:scale-95`
    }

    return `${base} border-[#DCE9DF] bg-white`
  }

  const isPlaying =
    state.phase === 'showing' || state.phase === 'input' || state.phase === 'feedback'

  return (
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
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
                <p className="text-sm font-semibold text-[#2E7D5B]">Pattern Recall</p>
                <h1 className="mt-1 text-2xl font-semibold text-[#18392B]">
                  {t('common.roundOf', { current: state.round, total: TOTAL_ROUNDS })}
                </h1>
              </div>
              <div className="rounded-xl border border-[#DCE9DF] bg-white px-3.5 py-2 text-right">
                <p className="text-xs text-[#5E7A6B]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[#2E7D5B]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_ROUNDS }, (_, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${
                    index < state.round ? 'bg-[#2E7D5B]' : 'bg-[#E3EEE6]'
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
                <p className="text-lg font-medium text-[#2E7D5B]">{t('pattern.watch')}</p>
              )}
              {state.phase === 'input' && (
                <p className="text-lg font-medium text-[#18392B]">{t('pattern.yourTurn')}</p>
              )}
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[#2E7D5B]">{t('pattern.gotIt')}</p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-lg font-medium text-[#8B2E2E]">{t('pattern.notQuite')}</p>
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
                    aria-label={t('pattern.tile', { number: tile + 1 })}
                    data-tile={tile}
                    data-flash={flashing ? 'true' : 'false'}
                    disabled={state.phase !== 'input'}
                    onClick={() => dispatch({ type: 'PRESS_TILE', tile })}
                    className={tileClasses(tile)}
                  />
                )
              })}
            </div>

            <p className="mt-5 text-center text-sm text-[#70897B]">
              {state.phase === 'showing' && t('pattern.watchAll')}
              {state.phase === 'input' && t('pattern.tapCount', { count: state.level })}
              {state.phase === 'feedback' && t('pattern.takeTime')}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default PatternRecall
