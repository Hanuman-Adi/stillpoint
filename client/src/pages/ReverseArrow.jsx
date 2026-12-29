import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BreathingPause from '../components/BreathingPause'
import HowToPlay from '../components/HowToPlay'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
import { useLanguage } from '../LanguageContext'

const GAME_ID = 'reverse-arrow'
const TOTAL_TRIALS = 30
const SHOW_MS = 3000
const WRONG_FEEDBACK_MS = 800
const CORRECT_FEEDBACK_MS = 420
const TIMEOUT_FEEDBACK_MS = 520
const RING_CIRCUMFERENCE = 214

const DIRECTIONS = [
  { id: 'up', glyph: '↑', opposite: 'down', key: 'ArrowUp' },
  { id: 'down', glyph: '↓', opposite: 'up', key: 'ArrowDown' },
  { id: 'left', glyph: '←', opposite: 'right', key: 'ArrowLeft' },
  { id: 'right', glyph: '→', opposite: 'left', key: 'ArrowRight' },
]

const REVERSE_ARROW_CSS = `
@keyframes ra-arrow-enter-centered {
  0% { opacity: 0; transform: translate(-50%, calc(-50% - 30px)) scale(.65); }
  75% { opacity: 1; transform: translate(-50%, calc(-50% + 3px)) scale(1.05); }
  100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
@keyframes ra-arrow-through {
  to { opacity: 0; transform: translate(-50%, calc(-50% - 54px)) scale(.75); }
}
@keyframes ra-sparkle {
  0% { opacity: 0; transform: scale(.3) rotate(-18deg); }
  45% { opacity: 1; transform: scale(1.15) rotate(8deg); }
  100% { opacity: 0; transform: scale(.8) rotate(18deg); }
}
@keyframes ra-ring-drain {
  to { stroke-dashoffset: ${RING_CIRCUMFERENCE}; }
}
@keyframes ra-ring-warning {
  0%, 66.66% { stroke: var(--ra-clock-accent); }
  66.67%, 100% { stroke: #E26A00; }
}
@keyframes ra-count-three {
  0%, 33.33% { opacity: 1; }
  33.34%, 100% { opacity: 0; }
}
@keyframes ra-count-two {
  0%, 33.33% { opacity: 0; }
  33.34%, 66.66% { opacity: 1; }
  66.67%, 100% { opacity: 0; }
}
@keyframes ra-count-one {
  0%, 66.66% { opacity: 0; }
  66.67%, 100% { opacity: 1; }
}
.ra-arrow-enter { animation: ra-arrow-enter-centered 360ms cubic-bezier(.2,.8,.2,1) both; }
.ra-arrow-through { animation: ra-arrow-through 380ms ease-in forwards; }
.ra-sparkle { animation: ra-sparkle 450ms ease-out both; }
.ra-confetti {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 7px;
  height: 10px;
  border-radius: 2px;
  background: var(--ra-color);
  animation: ra-confetti-burst 480ms ease-out forwards;
}
@keyframes ra-confetti-burst {
  from { opacity: 1; transform: translate(-50%, -50%) rotate(var(--ra-angle)) translateY(0) scale(1); }
  to { opacity: 0; transform: translate(-50%, -50%) rotate(var(--ra-angle)) translateY(-38px) scale(.55); }
}
.ra-timer-path {
  stroke-dasharray: ${RING_CIRCUMFERENCE};
  stroke-dashoffset: 0;
  animation: ra-ring-drain linear forwards, ra-ring-warning linear forwards;
}
.ra-timer-paused { animation-play-state: paused !important; }
.ra-time-readout {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #60432F;
  font-size: 1rem;
  font-weight: 800;
}
.ra-time-readout span {
  position: absolute;
  opacity: 0;
}
.ra-time-readout span:nth-child(1) { animation: ra-count-three ${SHOW_MS}ms steps(1, end) both; }
.ra-time-readout span:nth-child(2) { animation: ra-count-two ${SHOW_MS}ms steps(1, end) both; }
.ra-time-readout span:nth-child(3) { animation: ra-count-one ${SHOW_MS}ms steps(1, end) both; color: #E26A00; }
.ra-time-readout[data-paused="true"] span { animation-play-state: paused !important; }
.ra-arrow-mark {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
.ra-gate {
  transition: transform 160ms ease, filter 160ms ease;
  border: 5px solid #D8B66B;
  border-radius: 28%;
  background: linear-gradient(145deg, #9B6849 0%, #7D4E36 55%, #68402F 100%);
  box-shadow: inset 0 2px 0 rgba(255,244,205,.55), inset 0 -7px 12px rgba(62,36,26,.22), 0 8px 16px rgba(88,58,39,.2);
}
.ra-gate-rule {
  border: 2px solid rgba(255,255,255,.82);
  box-shadow: 0 2px 4px rgba(57,38,28,.2);
}
.ra-pad {
  border: 2px solid #C59B56 !important;
  border-radius: 22px !important;
  background: linear-gradient(145deg, #FFFDF2 0%, #F4DDAE 58%, #E6C584 100%) !important;
  color: #60432F !important;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.88), 0 5px 0 #B58B4C, 0 8px 12px rgba(91,63,38,.16);
}
.ra-pad:hover:not(:disabled) {
  background: linear-gradient(145deg, #FFFFFF 0%, #F9E8C2 58%, #EDCF91 100%) !important;
}
.ra-pad-answer {
  border-color: #B96843 !important;
  background: linear-gradient(145deg, #FFE8D0 0%, #F4B77F 100%) !important;
  box-shadow: 0 0 0 4px rgba(209,124,67,.2), 0 5px 0 #AA6945, 0 8px 16px rgba(87,66,50,.12);
  opacity: 1 !important;
}
.ra-gate-closed { transform: scale(.96); filter: saturate(.72); }
@media (prefers-reduced-motion: reduce) {
  .ra-arrow-enter, .ra-arrow-through, .ra-sparkle, .ra-confetti { animation: none; }
  .ra-timer-path {
    animation: ra-ring-warning ${SHOW_MS}ms steps(1, end) forwards;
    stroke-dashoffset: 0;
  }
  .ra-gate { transition: none; }
}
`

function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function buildTrials() {
  const mixedRules = shuffle([
    ...Array.from({ length: (TOTAL_TRIALS - 8) / 2 }, () => 'same'),
    ...Array.from({ length: (TOTAL_TRIALS - 8) / 2 }, () => 'opposite'),
  ])
  const directions = shuffle(
    Array.from({ length: TOTAL_TRIALS }, (_, index) => DIRECTIONS[index % DIRECTIONS.length]),
  )

  return Array.from({ length: TOTAL_TRIALS }, (_, index) => ({
    direction: directions[index],
    mode: index < 8 ? 'same' : mixedRules[index - 8],
  }))
}

function ReverseArrow() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const startTimeRef = useRef(0)
  const trialStartedAtRef = useRef(0)
  const answeredRef = useRef(false)
  const timerRef = useRef(null)
  const feedbackTimerRef = useRef(null)
  const swipeStartRef = useRef(null)
  const reactionTimesRef = useRef([])
  const bestComboRef = useRef(0)
  const savedRef = useRef(false)

  const [phase, setPhase] = useState('intro') // intro | play | feedback | pause | finish
  const [trials, setTrials] = useState(() => buildTrials())
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [feedback, setFeedback] = useState(null) // correct | wrong | timeout
  const [correctDirection, setCorrectDirection] = useState(null)
  const [saveState, setSaveState] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [resultStats, setResultStats] = useState(null)

  const current = trials[index]
  const expectedDirection = current
    ? current.mode === 'same' ? current.direction.id : current.direction.opposite
    : null

  const finishGame = useCallback(async (finalCorrect, finalPauses) => {
    if (savedRef.current) return
    savedRef.current = true
    playSound('win')
    const accuracy = Math.round((finalCorrect / TOTAL_TRIALS) * 100)
    const reactionTimes = reactionTimesRef.current
    const avgReactionMs = reactionTimes.length
      ? Math.round(reactionTimes.reduce((sum, time) => sum + time, 0) / reactionTimes.length)
      : 0
    setResultStats({
      accuracy,
      correct: finalCorrect,
      bestCombo: bestComboRef.current,
      avgReactionMs,
    })
    setPhase('finish')
    setSaveState('saving')
    const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
    try {
      const saved = await saveGameResult({
        game: GAME_ID,
        accuracy,
        bestLevel: accuracy >= 80 ? 3 : accuracy >= 55 ? 2 : 1,
        durationSec,
        pauses: finalPauses,
      })
      setSessionId(saved?.session?.id ?? null)
      setSaveState('saved')
    } catch {
      savedRef.current = false
      setSaveState('error')
    }
  }, [])

  const advance = useCallback((nextCorrect, nextStreak, nextPauses, feedbackDuration) => {
    clearTimeout(feedbackTimerRef.current)
    setPhase('feedback')
    feedbackTimerRef.current = setTimeout(() => {
      if (index + 1 >= TOTAL_TRIALS) {
        finishGame(nextCorrect, nextPauses)
        return
      }
      if (nextStreak >= 2) {
        setWrongStreak(0)
        setPauses(nextPauses + 1)
        setPhase('pause')
        return
      }
      setFeedback(null)
      setCorrectDirection(null)
      answeredRef.current = false
      setIndex((previous) => previous + 1)
      setPhase('play')
    }, feedbackDuration)
  }, [finishGame, index])

  useEffect(() => {
    if (phase !== 'play' || !current) return undefined
    answeredRef.current = false
    trialStartedAtRef.current = performance.now()
    timerRef.current = setTimeout(() => {
      if (answeredRef.current) return
      answeredRef.current = true
      const nextStreak = wrongStreak + 1
      setWrongStreak(nextStreak)
      setCombo(0)
      playSound('wrong')
      setFeedback('timeout')
      setCorrectDirection(expectedDirection)
      advance(correct, nextStreak, pauses, TIMEOUT_FEEDBACK_MS)
    }, SHOW_MS)
    return () => clearTimeout(timerRef.current)
  }, [phase, current, expectedDirection, correct, wrongStreak, pauses, advance])

  useEffect(() => () => {
    clearTimeout(timerRef.current)
    clearTimeout(feedbackTimerRef.current)
  }, [])

  const choose = useCallback((directionId) => {
    if (phase !== 'play' || answeredRef.current || !current) return
    answeredRef.current = true
    clearTimeout(timerRef.current)
    reactionTimesRef.current.push(Math.max(0, Math.round(performance.now() - trialStartedAtRef.current)))

    if (directionId === expectedDirection) {
      playSound('correct')
      const nextCorrect = correct + 1
      const nextCombo = combo + 1
      setCorrect(nextCorrect)
      setCombo(nextCombo)
      const nextBest = Math.max(bestComboRef.current, nextCombo)
      bestComboRef.current = nextBest
      setBestCombo(nextBest)
      setWrongStreak(0)
      setFeedback('correct')
      setCorrectDirection(null)
      advance(nextCorrect, 0, pauses, CORRECT_FEEDBACK_MS)
      return
    }

    playSound('wrong')
    const nextStreak = wrongStreak + 1
    setCombo(0)
    setWrongStreak(nextStreak)
    setFeedback('wrong')
    setCorrectDirection(expectedDirection)
    advance(correct, nextStreak, pauses, WRONG_FEEDBACK_MS)
  }, [phase, current, expectedDirection, correct, combo, wrongStreak, pauses, advance])

  useEffect(() => {
    const onKey = (event) => {
      const match = DIRECTIONS.find((direction) => direction.key === event.key)
      if (match) {
        event.preventDefault()
        choose(match.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose])

  function handlePointerDown(event) {
    if (phase !== 'play') return
    swipeStartRef.current = { x: event.clientX, y: event.clientY }
  }

  function handlePointerUp(event) {
    if (phase !== 'play' || !swipeStartRef.current) return
    const deltaX = event.clientX - swipeStartRef.current.x
    const deltaY = event.clientY - swipeStartRef.current.y
    swipeStartRef.current = null
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 36) return
    event.preventDefault()
    choose(Math.abs(deltaX) > Math.abs(deltaY)
      ? deltaX > 0 ? 'right' : 'left'
      : deltaY > 0 ? 'down' : 'up')
  }

  function start() {
    clearTimeout(timerRef.current)
    clearTimeout(feedbackTimerRef.current)
    startTimeRef.current = Date.now()
    answeredRef.current = false
    reactionTimesRef.current = []
    bestComboRef.current = 0
    setTrials(buildTrials())
    setIndex(0)
    setCorrect(0)
    setCombo(0)
    setBestCombo(0)
    setWrongStreak(0)
    setPauses(0)
    setFeedback(null)
    setCorrectDirection(null)
    setResultStats(null)
    setSaveState('idle')
    setSessionId(null)
    savedRef.current = false
    setPhase('play')
  }

  const accuracy = resultStats?.accuracy ?? 0
  const isActive = phase === 'play' || phase === 'feedback'

  return (
    <main className="tc-game-screen tc-bg-reverse-arrow tc-game-fit-screen px-3 pb-1 pt-1 text-[#2F3033] sm:px-6">
      <style>{REVERSE_ARROW_CSS}</style>
      <div className="tc-game-fit-content mx-auto w-full max-w-[900px]">

        <section className={`np-card tc-page-enter ${isActive ? 'tc-game-fit-panel mt-0 p-3 sm:p-4' : 'mt-3 p-4 sm:mt-4 sm:p-5'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-[#5E725F]">{t('revArrow.title')}</h1>
              {phase === 'intro' && <p className="mt-1 text-sm text-[#56585D]">{t('revArrow.subtitle')}</p>}
            </div>
          </div>

          {phase === 'intro' && (
            <HowToPlay
              area="memory"
              accent="#2878E8"
              eyebrow={t('revArrow.title')}
              titleKey="revArrow.subtitle"
              stepKeys={['revArrow.rule1', 'revArrow.rule2', 'revArrow.rule3']}
              onStart={start}
              onClose={() => navigate('/home')}
            />
          )}

          {phase === 'pause' && (
            <div className="mt-4">
              <BreathingPause
                seconds={20}
                recovery
                onDone={() => {
                  setFeedback(null)
                  setCorrectDirection(null)
                  setIndex((previous) => previous + 1)
                  answeredRef.current = false
                  setPhase('play')
                }}
              />
            </div>
          )}

          {isActive && current && (
            <div className="ra-play-layout mt-2">
              <div className="ra-status-panel" role="group" aria-label={t('revArrow.title')}>
                <div className="ra-status-box ra-time-box">
                  <span className="ra-status-label">{t('revArrow.time')}</span>
                  <div
                    className="ra-time-clock"
                    key={`clock-${index}`}
                    role="img"
                    aria-label={t('revArrow.durationLabel')}
                  >
                    <svg viewBox="0 0 72 72" className="-rotate-90" aria-hidden="true">
                      <circle cx="36" cy="36" r="34" fill="none" stroke="#E3D8C3" strokeWidth="3" />
                      <circle
                        key={`clock-path-${index}`}
                        className={`ra-timer-path ${phase === 'feedback' ? 'ra-timer-paused' : ''}`}
                        cx="36"
                        cy="36"
                        r="34"
                        fill="none"
                        stroke="var(--ra-clock-accent)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        style={{
                          '--ra-clock-accent': current.mode === 'same' ? '#1F64B0' : '#B4530F',
                          animationDuration: `${SHOW_MS}ms`,
                        }}
                      />
                    </svg>
                    <span className="ra-time-readout" data-paused={phase === 'feedback'} aria-hidden="true">
                      <span>3</span>
                      <span>2</span>
                      <span>1</span>
                    </span>
                  </div>
                </div>
                <div className="ra-status-box">
                  <span className="ra-status-label">{t('revArrow.trial')}</span>
                  <strong className="ra-status-value">{index + 1}/{TOTAL_TRIALS}</strong>
                </div>
                <div className="ra-status-box">
                  <span className="ra-status-label">{t('revArrow.score')}</span>
                  <strong className="ra-status-value">{correct}</strong>
                  <span className="ra-status-sub">🔥 {combo}× {t('revArrow.combo')}</span>
                </div>
              </div>

              <div
                className="tc-reverse-stage relative flex w-full touch-none items-center justify-center overflow-hidden rounded-3xl border border-[#D5C39F] px-2 py-2 ra-board-stage"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => { swipeStartRef.current = null }}
              >
                <div className="ra-board">
                  <span />
                  <button
                    type="button"
                    aria-label={t('revArrow.dirUp')}
                    disabled={phase !== 'play'}
                    onClick={() => choose('up')}
                    className={`np-btn ra-pad relative flex items-center justify-center p-0 text-3xl font-bold active:scale-95 ${correctDirection === 'up' ? 'ra-pad-answer' : ''}`}
                  >
                    ↑
                  </button>
                  <span />

                  <button
                    type="button"
                    aria-label={t('revArrow.dirLeft')}
                    disabled={phase !== 'play'}
                    onClick={() => choose('left')}
                    className={`np-btn ra-pad relative flex items-center justify-center p-0 text-3xl font-bold active:scale-95 ${correctDirection === 'left' ? 'ra-pad-answer' : ''}`}
                  >
                    ←
                  </button>

                  <div className={`ra-gate relative flex h-[90%] w-[90%] flex-col items-center justify-start transition-all ${feedback === 'wrong' || feedback === 'timeout' ? 'ra-gate-closed' : ''}`}>
                    <span className={`ra-gate-rule absolute top-[7%] z-10 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-[.12em] text-white ${current.mode === 'same' ? 'bg-[#1F64B0]' : 'bg-[#B4530F]'}`}>
                      {t(current.mode === 'same' ? 'revArrow.same' : 'revArrow.opposite')}
                    </span>
                    <span className="absolute bottom-[5%] z-10 text-[8px] font-semibold uppercase tracking-wide text-[#F8E8CE]">{t('revArrow.gate')}</span>
                    {feedback === 'correct' && (
                      <>
                        <span aria-hidden="true" className="ra-sparkle absolute -right-2 -top-2 z-20 text-3xl">✦</span>
                        {['#FFE38A', '#FF8B79', '#8CE0AD', '#FFFFFF', '#B4E5FF', '#F6A9D7'].map((color, confettiIndex) => (
                          <span
                            key={`${index}-${color}`}
                            aria-hidden="true"
                            className="ra-confetti pointer-events-none"
                            style={{ '--ra-color': color, '--ra-angle': `${confettiIndex * 60}deg` }}
                          />
                        ))}
                      </>
                    )}
                    <span
                      key={`arrow-${index}`}
                      className={`ra-arrow-mark select-none text-5xl font-extrabold leading-none text-[#FFF7E8] drop-shadow-[0_2px_1px_rgba(54,37,29,.45)] ${feedback === 'correct' ? 'ra-arrow-through' : phase === 'play' ? 'ra-arrow-enter' : ''}`}
                    >
                      {current.direction.glyph}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={t('revArrow.dirRight')}
                    disabled={phase !== 'play'}
                    onClick={() => choose('right')}
                    className={`np-btn ra-pad relative flex items-center justify-center p-0 text-3xl font-bold active:scale-95 ${correctDirection === 'right' ? 'ra-pad-answer' : ''}`}
                  >
                    →
                  </button>

                  <span />
                  <button
                    type="button"
                    aria-label={t('revArrow.dirDown')}
                    disabled={phase !== 'play'}
                    onClick={() => choose('down')}
                    className={`np-btn ra-pad relative flex items-center justify-center p-0 text-3xl font-bold active:scale-95 ${correctDirection === 'down' ? 'ra-pad-answer' : ''}`}
                  >
                    ↓
                  </button>
                  <span />
                </div>
              </div>

              <div className="ra-feedback text-center text-sm font-bold" role="status" aria-live="polite">
                {feedback === 'correct' && (
                  <span className="text-[#1F8A64]">
                    ✓ {t('game.feedback.correct')}
                    {combo > 1 && <> · {combo >= 5 ? `🔥 ${t('redDisk.onFire')}` : t('redDisk.nice')} {combo}×</>}
                  </span>
                )}
                {feedback === 'wrong' && <span className="text-[#B54B4B]">{t('game.feedback.wrong')} — {t('revArrow.correctPad')} {DIRECTIONS.find((direction) => direction.id === correctDirection)?.glyph}</span>}
                {feedback === 'timeout' && <span className="text-[#9A6B42]">{t('revArrow.missed')} — {t('revArrow.correctPad')} {DIRECTIONS.find((direction) => direction.id === correctDirection)?.glyph}</span>}
              </div>
              <p className="ra-key-hint text-center text-xs text-[#56585D]">{t('revArrow.keyHint')}</p>
            </div>
          )}

          {phase === 'finish' && resultStats && (
            <div className="mt-5 text-center">
              <p className="text-4xl" aria-hidden="true">↕️</p>
              <h2 className="mt-2 text-2xl font-bold">{t('revArrow.finishTitle')}</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.accuracy')}</p>
                  <p className="text-xl font-bold text-[#5E725F]">{accuracy}%</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('revArrow.correct')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{resultStats.correct}/{TOTAL_TRIALS}</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('revArrow.bestCombo')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{resultStats.bestCombo}</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('revArrow.avgReaction')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{resultStats.avgReactionMs ? `${resultStats.avgReactionMs} ms` : '—'}</p>
                </div>
                <div className="np-inset col-span-2 p-3">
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
              <ReflectionQuestion sessionId={sessionId} />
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
