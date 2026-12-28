import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import { saveGameResult } from '../gameSessions'
import { useLanguage } from '../LanguageContext'

const TOTAL_TRIALS = 50
const SHOW_MS = 1200
const GAP_MS = 250

const DIRS = [
  { id: 'up', glyph: '↑', opposite: 'down', key: 'ArrowUp' },
  { id: 'down', glyph: '↓', opposite: 'up', key: 'ArrowDown' },
  { id: 'left', glyph: '←', opposite: 'right', key: 'ArrowLeft' },
  { id: 'right', glyph: '→', opposite: 'left', key: 'ArrowRight' },
]

function buildTrials() {
  return Array.from({ length: TOTAL_TRIALS }, () => DIRS[Math.floor(Math.random() * DIRS.length)])
}

function ReverseArrow() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const startTimeRef = useRef(0)
  const answeredRef = useRef(false)
  const timerRef = useRef(null)

  const [phase, setPhase] = useState('intro') // intro | play | gap | pause | finish
  const [trials, setTrials] = useState(() => buildTrials())
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [feedback, setFeedback] = useState(null) // correct | wrong | timeout
  const [saveState, setSaveState] = useState('idle')

  const current = trials[index]

  const finishGame = useCallback(async (finalCorrect, finalPauses) => {
    setPhase('finish')
    setSaveState('saving')
    const accuracy = Math.round((finalCorrect / TOTAL_TRIALS) * 100)
    const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
    try {
      await saveGameResult({
        game: 'reverse-arrow',
        accuracy,
        bestLevel: accuracy >= 80 ? 3 : accuracy >= 55 ? 2 : 1,
        durationSec,
        pauses: finalPauses,
      })
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
  }, [])

  const advance = useCallback(
    (nextCorrect, nextStreak, nextPauses) => {
      if (index + 1 >= TOTAL_TRIALS) {
        finishGame(nextCorrect, nextPauses)
        return
      }
      if (nextStreak >= 3) {
        setWrongStreak(0)
        setPauses(nextPauses + 1)
        setPhase('pause')
        return
      }
      setPhase('gap')
      timerRef.current = setTimeout(() => {
        setFeedback(null)
        setIndex((prev) => prev + 1)
        answeredRef.current = false
        setPhase('play')
      }, GAP_MS)
    },
    [finishGame, index],
  )

  useEffect(() => {
    if (phase !== 'play' || !current) return undefined
    timerRef.current = setTimeout(() => {
      if (answeredRef.current) return
      answeredRef.current = true
      const nextStreak = wrongStreak + 1
      setWrongStreak(nextStreak)
      setFeedback('timeout')
      advance(correct, nextStreak, pauses)
    }, SHOW_MS)
    return () => clearTimeout(timerRef.current)
  }, [phase, current, correct, wrongStreak, pauses, advance])

  const choose = useCallback(
    (dirId) => {
      if (phase !== 'play' || answeredRef.current || !current) return
      answeredRef.current = true
      clearTimeout(timerRef.current)
      if (dirId === current.opposite) {
        const nextCorrect = correct + 1
        setCorrect(nextCorrect)
        setWrongStreak(0)
        setFeedback('correct')
        advance(nextCorrect, 0, pauses)
      } else {
        const nextStreak = wrongStreak + 1
        setWrongStreak(nextStreak)
        setFeedback('wrong')
        advance(correct, nextStreak, pauses)
      }
    },
    [phase, current, correct, wrongStreak, pauses, advance],
  )

  useEffect(() => {
    const onKey = (event) => {
      const match = DIRS.find((d) => d.key === event.key)
      if (match) {
        event.preventDefault()
        choose(match.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose])

  function start() {
    startTimeRef.current = Date.now()
    answeredRef.current = false
    setTrials(buildTrials())
    setIndex(0)
    setCorrect(0)
    setWrongStreak(0)
    setPauses(0)
    setFeedback(null)
    setSaveState('idle')
    setPhase('play')
  }

  const accuracy = Math.round((correct / TOTAL_TRIALS) * 100)

  return (
    <main className="min-h-dvh px-4 pb-12 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <AppHeader />

        <section className="np-card tc-page-enter mt-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-[#5E725F]">{t('revArrow.title')}</h1>
              <p className="mt-1 text-sm text-[#56585D]">{t('revArrow.subtitle')}</p>
            </div>
            {(phase === 'play' || phase === 'gap') && (
              <span className="np-badge">
                {t('common.roundOf', { current: index + 1, total: TOTAL_TRIALS })}
              </span>
            )}
          </div>

          {phase === 'intro' && (
            <div className="mt-5 space-y-4">
              <div className="np-inset space-y-2 p-4 text-sm text-[#2F3033]">
                <p>↕️ <strong>{t('revArrow.rule1')}</strong></p>
                <p>⏱️ <strong>{t('revArrow.rule2')}</strong></p>
                <p>💡 <strong>{t('revArrow.rule3')}</strong></p>
              </div>
              <button type="button" onClick={start} className="np-btn np-btn-primary w-full py-3.5 text-lg">
                {t('game.start')}
              </button>
            </div>
          )}

          {phase === 'pause' && (
            <div className="mt-5">
              <BreathingPause
                seconds={20}
                onDone={() => {
                  setFeedback(null)
                  setIndex((prev) => prev + 1)
                  answeredRef.current = false
                  setPhase('play')
                }}
              />
            </div>
          )}

          {(phase === 'play' || phase === 'gap') && (
            <div className="mt-5 flex flex-col items-center">
              <div className="flex h-44 w-full items-center justify-center rounded-2xl border border-[#E0DBD0] bg-[#FAF8F2]">
                {phase === 'play' && current && (
                  <span className="text-8xl font-bold text-[#6F5B7E] select-none">{current.glyph}</span>
                )}
              </div>

              <div className="mt-2 h-7 text-center text-sm font-bold">
                {feedback === 'correct' && <span className="text-[#1F8A64]">✓ {t('game.feedback.correct')}</span>}
                {feedback === 'wrong' && <span className="text-[#B54B4B]">{t('game.feedback.wrong')}</span>}
                {feedback === 'timeout' && <span className="text-[#7A5210]">{t('game.feedback.timeout')}</span>}
              </div>

              {/* Clean D-pad for opposite arrow taps */}
              <div className="mt-2 grid grid-cols-3 gap-2.5">
                <span />
                <button
                  type="button"
                  aria-label="Up"
                  onClick={() => choose('up')}
                  className="np-btn h-16 w-16 text-3xl font-bold hover:bg-[#EEE8F2] active:scale-95"
                >
                  ↑
                </button>
                <span />
                <button
                  type="button"
                  aria-label="Left"
                  onClick={() => choose('left')}
                  className="np-btn h-16 w-16 text-3xl font-bold hover:bg-[#EEE8F2] active:scale-95"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Down"
                  onClick={() => choose('down')}
                  className="np-btn h-16 w-16 text-3xl font-bold hover:bg-[#EEE8F2] active:scale-95"
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="Right"
                  onClick={() => choose('right')}
                  className="np-btn h-16 w-16 text-3xl font-bold hover:bg-[#EEE8F2] active:scale-95"
                >
                  →
                </button>
              </div>
              <p className="mt-3 text-xs text-[#56585D]">{t('revArrow.keyHint')}</p>
            </div>
          )}

          {phase === 'finish' && (
            <div className="mt-6 text-center">
              <p className="text-4xl" aria-hidden="true">↕️</p>
              <h2 className="mt-2 text-2xl font-bold">{t('revArrow.finishTitle')}</h2>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.accuracy')}</p>
                  <p className="text-xl font-bold text-[#5E725F]">{accuracy}%</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('revArrow.correct')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{correct}/{TOTAL_TRIALS}</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.pauses')}</p>
                  <p className="text-xl font-bold text-[#2F3033]">{pauses}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[#56585D]">
                {saveState === 'saving'
                  ? t('common.savingResult')
                  : saveState === 'saved'
                    ? t('common.resultSaved')
                    : saveState === 'error'
                      ? t('common.couldNotSave')
                      : ''}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={start} className="np-btn np-btn-primary px-5 py-2.5">
                  {t('common.tryAgain')}
                </button>
                <button type="button" onClick={() => navigate('/home')} className="np-btn px-5 py-2.5">
                  {t('common.backToHome')}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default ReverseArrow
