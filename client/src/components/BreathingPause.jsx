import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../LanguageContext'
import useBodyScrollLock from './useBodyScrollLock'
import {
  isBreathingBreakSuppressed,
  suppressBreathingBreak,
} from '../gameBreathingBreaks'

const PHASE_MS = 5000 // 5s in + 5s out = one 10s breath (6 breaths per minute)
const CYCLE_MS = PHASE_MS * 2
const TICK_MS = 100

const DURATIONS = [
  { seconds: 30, labelKey: 'breathing.duration.30', breathsKey: 'breathing.breaths.3' },
  { seconds: 60, labelKey: 'breathing.duration.60', breathsKey: 'breathing.breaths.6' },
]

const OUTER_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]
const INNER_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]

const FLOWER_MIN_SCALE = 0.42
const FLOWER_OPEN_RADIUS = 80
const FLOWER_SMALL_RADIUS = Number((FLOWER_OPEN_RADIUS * FLOWER_MIN_SCALE).toFixed(2))

const FLOWER_CSS = `
@keyframes tc-flower-breathe {
  0%, 100% { transform: scale(${FLOWER_MIN_SCALE}) rotate(-14deg); }
  50% { transform: scale(1) rotate(0deg); }
}
@keyframes tc-flower-outer-color {
  0%, 100% { fill: var(--tc-flower-outer-soft); }
  50% { fill: var(--tc-flower-outer-open); }
}
@keyframes tc-flower-inner-color {
  0%, 100% { fill: var(--tc-flower-inner-soft); }
  50% { fill: var(--tc-flower-inner-open); }
}
@keyframes tc-flower-outline-color {
  0%, 100% { stroke: var(--tc-flower-outline-soft); }
  50% { stroke: var(--tc-flower-outline-open); }
}
@keyframes tc-flower-glow-color {
  0%, 100% {
    fill: var(--tc-flower-glow-soft);
    opacity: var(--tc-flower-glow-soft-opacity);
  }
  50% {
    fill: var(--tc-flower-glow-open);
    opacity: var(--tc-flower-glow-open-opacity);
  }
}
.tc-flower-group {
  transform-origin: 100px 104px;
  transform-box: view-box;
  animation: tc-flower-breathe 10s cubic-bezier(0.37, 0, 0.63, 1) infinite;
  animation-play-state: var(--tc-flower-play-state);
}
.tc-flower-outer {
  animation: tc-flower-outer-color 10s ease-in-out infinite;
  animation-play-state: var(--tc-flower-play-state);
}
.tc-flower-inner {
  animation: tc-flower-inner-color 10s ease-in-out infinite;
  animation-play-state: var(--tc-flower-play-state);
}
.tc-flower-outline {
  animation: tc-flower-outline-color 10s ease-in-out infinite;
  animation-play-state: var(--tc-flower-play-state);
}
.tc-flower-glow {
  animation: tc-flower-glow-color 10s ease-in-out infinite;
  animation-play-state: var(--tc-flower-play-state);
}
@media (prefers-reduced-motion: reduce) {
  .tc-flower-group, .tc-flower-outer, .tc-flower-inner, .tc-flower-outline, .tc-flower-glow {
    animation: none !important;
  }
}
`

function initialDuration(seconds) {
  return seconds >= 60 ? 60 : 30
}

function Flower({ started, paused, recovery = false }) {
  const outerSoft = recovery ? '#A58AF4' : '#7BA889'
  const outerOpen = '#8A6CE2'
  const innerSoft = recovery ? '#EDE7FF' : '#C9DFCB'
  const innerOpen = '#D8CCFA'
  const outlineSoft = '#3F7A52'
  const outlineOpen = '#5B32C9'
  const glowColor = recovery ? '#5B32C9' : '#3F7A52'
  const flowerStyle = {
    '--tc-flower-play-state': started && !paused ? 'running' : 'paused',
    '--tc-flower-outer-soft': outerSoft,
    '--tc-flower-outer-open': outerOpen,
    '--tc-flower-inner-soft': innerSoft,
    '--tc-flower-inner-open': innerOpen,
    '--tc-flower-outline-soft': outlineSoft,
    '--tc-flower-outline-open': outlineOpen,
    '--tc-flower-glow-soft': glowColor,
    '--tc-flower-glow-open': '#5B32C9',
    '--tc-flower-glow-soft-opacity': 0.12,
    '--tc-flower-glow-open-opacity': recovery ? 0.24 : 0.28,
  }

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[188px] sm:max-w-[208px]"
      style={flowerStyle}
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="presentation">
        <circle
          cx="100"
          cy="104"
          r={FLOWER_OPEN_RADIUS + 4}
          fill={glowColor}
          opacity={0.12}
          className="tc-flower-glow"
        />

        <g
          className="tc-flower-group"
          style={{ transform: `scale(${FLOWER_MIN_SCALE}) rotate(-14deg)` }}
        >
          {OUTER_ANGLES.map((angle) => (
            <path
              key={`outer-${angle}`}
              d="M100 104 C 82 82, 82 48, 100 24 C 118 48, 118 82, 100 104 Z"
              fill={outerSoft}
              fillOpacity="0.86"
              stroke="#FFFDF9"
              strokeWidth="1.4"
              strokeOpacity="0.7"
              transform={`rotate(${angle} 100 104)`}
              className="tc-flower-outer"
            />
          ))}
          {INNER_ANGLES.map((angle) => (
            <path
              key={`inner-${angle}`}
              d="M100 104 C 90 91, 90 70, 100 54 C 110 70, 110 91, 100 104 Z"
              fill={innerSoft}
              fillOpacity="0.94"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.65"
              transform={`rotate(${angle} 100 104)`}
              className="tc-flower-inner"
            />
          ))}
          <circle cx="100" cy="104" r="12" fill="#F2C5A8" stroke="#FFFDF9" strokeWidth="2" />
          <circle cx="96.5" cy="100.5" r="3.2" fill="#FFFDF9" fillOpacity="0.85" />
        </g>

        {/* Two clean surrounding rings */}
        <circle
          cx="100"
          cy="104"
          r={FLOWER_OPEN_RADIUS}
          fill="none"
          stroke={outlineSoft}
          strokeWidth="2"
          strokeOpacity="0.55"
          className="tc-flower-outline"
        />
        <circle
          cx="100"
          cy="104"
          r={FLOWER_SMALL_RADIUS}
          fill="none"
          stroke="#A39AAE"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  )
}

function BreathingPause({
  seconds = 30,
  onDone,
  eyebrow,
  hint,
  paused = false,
  lockDuration = false,
  requireStart = false,
  recovery = false,
  inline = false,
  gameId = null,
}) {
  const { t } = useLanguage()
  useBodyScrollLock(!inline)
  const [duration, setDuration] = useState(() =>
    lockDuration || recovery ? Math.max(1, Math.round(seconds)) : initialDuration(seconds),
  )
  const [started, setStarted] = useState(!requireStart)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [flowerRunId, setFlowerRunId] = useState(0)
  const startRef = useRef(Date.now())
  const pausedAtRef = useRef(null)
  const finishedRef = useRef(false)
  const onDoneRef = useRef(onDone)
  const continueButtonRef = useRef(null)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!recovery || !gameId || !isBreathingBreakSuppressed(gameId)) return
    if (finishedRef.current) return
    finishedRef.current = true
    onDoneRef.current(false)
  }, [recovery, gameId])

  useEffect(() => {
    if (recovery) continueButtonRef.current?.focus()
  }, [recovery])

  useEffect(() => {
    if (!started) return
    if (paused) {
      pausedAtRef.current = Date.now()
    } else if (pausedAtRef.current !== null) {
      startRef.current += Date.now() - pausedAtRef.current
      pausedAtRef.current = null
    }
  }, [paused, started])

  useEffect(() => {
    if (!started || paused) return undefined
    const timer = setInterval(() => {
      const elapsed = Date.now() - startRef.current
      setElapsedMs(Math.min(elapsed, duration * 1000))
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [duration, started, paused])

  useEffect(() => {
    if (started && elapsedMs >= duration * 1000 && !finishedRef.current) {
      finishedRef.current = true
      onDoneRef.current(true)
    }
  }, [elapsedMs, duration, started])

  function handleStart() {
    finishedRef.current = false
    startRef.current = Date.now()
    pausedAtRef.current = null
    setElapsedMs(0)
    setFlowerRunId((current) => current + 1)
    setStarted(true)
  }

  function handleDurationChange(nextSeconds) {
    setDuration(nextSeconds)
    finishedRef.current = false
    startRef.current = Date.now()
    pausedAtRef.current = null
    setElapsedMs(0)
    setFlowerRunId((current) => current + 1)
    if (requireStart) setStarted(false)
  }

  function handleSkip() {
    if (finishedRef.current) return
    finishedRef.current = true
    onDoneRef.current(false)
  }

  function handleDontShowAgain() {
    if (finishedRef.current) return
    if (gameId) suppressBreathingBreak(gameId)
    finishedRef.current = true
    onDoneRef.current(false)
  }

  function handleContinue() {
    if (finishedRef.current) return
    finishedRef.current = true
    onDoneRef.current(true)
  }

  const totalMs = duration * 1000
  const clamped = Math.min(elapsedMs, totalMs)
  const phaseIndex = Math.floor(clamped / PHASE_MS)
  const inhale = phaseIndex % 2 === 0
  const totalBreaths = Math.max(1, Math.round(duration / 10))
  const breathNumber = Math.min(totalBreaths, Math.floor(clamped / CYCLE_MS) + 1)
  const secondsLeft = Math.max(0, Math.ceil((totalMs - clamped) / 1000))
  const progress = (clamped / totalMs) * 100
  const eyebrowText = eyebrow ?? t('breathing.pause.eyebrow')
  const hintText = hint ?? t('breathing.pause.hint')

  if (recovery) {
    return createPortal((
      <div
        className="game-recovery-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="game-recovery-title"
      >
        <section
          data-breathing="true"
          className="game-recovery-card"
        >
          <h1 id="game-recovery-title" className="game-recovery-title">
            {t('breathing.recovery.title')}
          </h1>

          <div className="game-recovery-breath">
            <Flower key={flowerRunId} started={started} paused={paused} recovery />
            <p className="game-recovery-cue" aria-live="polite">
              {inhale ? t('breathing.in') : t('breathing.out')}
            </p>
          </div>

          <div className="game-recovery-progress">
            <span>{t('breathing.secondsLeft', { seconds: secondsLeft })}</span>
          </div>
          <div
            className="game-recovery-track"
            role="progressbar"
            aria-label={t('breathing.progress')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div style={{ width: `${progress}%` }} />
          </div>
          <button
            ref={continueButtonRef}
            type="button"
            onClick={handleContinue}
            className="game-recovery-continue"
          >
            {t('breathing.skip')}
          </button>
          {gameId && (
            <button
              type="button"
              onClick={handleDontShowAgain}
              className="game-recovery-dont-show"
            >
              {t('breathing.dontShowAgain')}
            </button>
          )}
        </section>
        <style>{FLOWER_CSS}</style>
      </div>
    ), document.body)
  }

  const breathingPanel = (
    <section
      data-breathing="true"
      role={inline ? 'region' : undefined}
      aria-label={inline ? t('breathing.pause.aria') : undefined}
      className={`${inline ? 'tc-breathing-inline-card' : 'game-breathing-card'} rounded-[24px] border border-[#E4D9FC]/80 bg-[#FFFDF9] p-5 text-center text-[#30283D] sm:p-6`}
      style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)' }}
    >
      <style>{FLOWER_CSS}</style>

      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5B32C9]">{eyebrowText}</p>
      <h1 className="mt-1 text-2xl font-bold text-[#30283D] sm:text-3xl" aria-live="polite">
        {!started
          ? 'Ready to breathe'
          : inhale
            ? t('breathing.in')
            : t('breathing.out')}
      </h1>

      <div className="my-2">
        <Flower key={flowerRunId} started={started} paused={paused} />
      </div>

      <div className="flex items-center justify-center gap-4 text-sm font-semibold">
        <span className="rounded-full bg-[#F0EAFE] px-3 py-1 text-[#3A2382]">
          {t('breathing.breathOf', { current: breathNumber, total: totalBreaths })}
        </span>
        <span className="rounded-full bg-[#EEF3E9] px-3 py-1 text-[#3F7A52]">
          {t('breathing.secondsLeft', { seconds: secondsLeft })}
        </span>
      </div>

      {!lockDuration && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {DURATIONS.map((item) => {
            const active = duration === item.seconds
            return (
              <button
                key={item.seconds}
                type="button"
                aria-pressed={active}
                onClick={() => handleDurationChange(item.seconds)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#5B32C9] bg-[#F0EAFE] text-[#3A2382]'
                    : 'border-[#E4D9FC] bg-[#FFFDF9] text-[#746F80] hover:bg-[#F8F5FC]'
                }`}
              >
                {t(item.labelKey)} ({t(item.breathsKey)})
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EAE4F3]">
        <div
          className="h-full rounded-full transition-all duration-150"
          style={{
            width: `${progress}%`,
            backgroundColor: inhale ? '#5B32C9' : '#3F7A52',
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
        {!started ? (
          <button
            type="button"
            onClick={handleStart}
            className="np-btn np-btn-primary px-6 py-2.5 text-sm font-bold"
          >
            Start breathing
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSkip}
            className="np-btn px-5 py-2.5 text-sm font-semibold"
          >
            {t('breathing.skip')}
          </button>
        )}
      </div>

      <p className="mt-3 text-xs text-[#746F80]">
        {t('breathing.comfort')} {hintText && !requireStart ? '' : ''}
      </p>
    </section>
  )

  if (inline) return breathingPanel

  return createPortal((
    <div
      className="game-recovery-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t('breathing.pause.aria')}
    >
      {breathingPanel}
    </div>
  ), document.body)
}

export default BreathingPause
