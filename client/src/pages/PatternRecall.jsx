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
    <section className="np-card mt-8 p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="px-font text-[10px] text-[#5B4BCF]">Pattern Recall</p>
        <span className="rounded-full border border-[#B9C3D8] bg-[#F4F7FD] px-3 py-1 text-sm text-[#565C7E]">
          {ready ? t('pattern.ready') : `${secondsLeft}s`}
        </span>
      </div>

      <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45]">{t('pattern.howToTitle')}</h1>

      <ul className="mt-5 space-y-4 text-base leading-7 text-[#565C7E]">
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F7FD] text-sm font-semibold text-[#5B4BCF]">
            1
          </span>
          <span>{t('pattern.howTo.1')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F7FD] text-sm font-semibold text-[#5B4BCF]">
            2
          </span>
          <span>{t('pattern.howTo.2')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F7FD] text-sm font-semibold text-[#5B4BCF]">
            3
          </span>
          <span>{t('pattern.howTo.3')}</span>
        </li>
        <li className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F7FD] text-sm font-semibold text-[#5B4BCF]">
            4
          </span>
          <span>{t('pattern.howTo.4')}</span>
        </li>
      </ul>

      <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#C9D4E8]">
        <div
          className="h-full rounded-full bg-[#5B4BCF] transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        disabled={!ready}
        onClick={onStart}
        className="mt-6 w-full rounded-xl bg-[#5B4BCF] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[#4A3CB8] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {ready ? t('game.start') : t('pattern.startCountdown', { seconds: secondsLeft })}
      </button>
      <p className="mt-3 text-center text-sm text-[#8A90AC]">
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
    <section className="np-card mt-8 p-6 text-center sm:p-8">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#5B4BCF]"><PixelSparkle className="h-5 w-5" /> {t('game.complete.pattern-recall')}</p>
      <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[#565C7E]">
        {getKindMessage(state.accuracy, t)}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">
            {Math.round(state.accuracy)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4">
          <p className="text-xs font-medium text-[#565C7E]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[#5B4BCF]">{state.bestLevel}</p>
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
      return `${base} scale-105 border-[#5B4BCF] bg-[#FFB84D] shadow-[0_0_28px_rgba(91,75,207,0.35)]`
    }

    if (state.phase === 'feedback' && state.selectedTile === tile) {
      if (state.feedback === 'wrong') return `${base} border-[#C66A6A] bg-[#F7DADA]`
      if (state.feedback === 'correct') return `${base} border-[#5B4BCF] bg-[#F4F7FD]`
    }

    if (state.phase === 'input') {
      return `${base} cursor-pointer border-[#B9C3D8] bg-[#DCE3F0] hover:border-[#5B4BCF] hover:bg-[#F4F7FD] active:scale-95`
    }

    return `${base} border-[#B9C3D8] bg-[#DCE3F0]`
  }

  const isPlaying =
    state.phase === 'showing' || state.phase === 'input' || state.phase === 'feedback'

  return (
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12">
      <div className="mx-auto w-full max-w-md lg:max-w-2xl">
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
                <p className="px-font text-[10px] text-[#5B4BCF]">Pattern Recall</p>
                <h1 className="mt-1 text-2xl font-semibold text-[#2B2F45]">
                  {t('common.roundOf', { current: state.round, total: TOTAL_ROUNDS })}
                </h1>
              </div>
              <div className="np-inset px-3.5 py-2 text-right">
                <p className="text-xs text-[#565C7E]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[#5B4BCF]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_ROUNDS }, (_, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${
                    index < state.round ? 'bg-[#5B4BCF]' : 'bg-[#C9D4E8]'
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
                <p className="text-lg font-medium text-[#5B4BCF]">{t('pattern.watch')}</p>
              )}
              {state.phase === 'input' && (
                <p className="text-lg font-medium text-[#2B2F45]">{t('pattern.yourTurn')}</p>
              )}
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[#5B4BCF]">{t('pattern.gotIt')}</p>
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

            <p className="mt-5 text-center text-sm text-[#8A90AC]">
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
