import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../LanguageContext'

const PHASE_MS = 5000 // 5s in + 5s out = one 10s breath (6 breaths per minute)
const CYCLE_MS = PHASE_MS * 2
const TICK_MS = 100

const DURATIONS = [
  { seconds: 30, labelKey: 'breathing.duration.30', breathsKey: 'breathing.breaths.3' },
  { seconds: 60, labelKey: 'breathing.duration.60', breathsKey: 'breathing.breaths.6' },
]

const OUTER_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]
const INNER_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]

const FLOWER_MIN_SCALE = 0.38
const FLOWER_OPEN_RADIUS = 82
const FLOWER_SMALL_RADIUS = Number((FLOWER_OPEN_RADIUS * FLOWER_MIN_SCALE).toFixed(2))

const FLOWER_CSS = `
@keyframes tc-bloom-in {
  0% { transform: scale(${FLOWER_MIN_SCALE}) rotate(-18deg); }
  100% { transform: scale(1) rotate(0deg); }
}
@keyframes tc-bloom-out {
  0% { transform: scale(1) rotate(0deg); }
  100% { transform: scale(${FLOWER_MIN_SCALE}) rotate(-18deg); }
}
.tc-bloom-in { animation: tc-bloom-in 5s linear both; }
.tc-bloom-out { animation: tc-bloom-out 5s linear both; }
`

function initialDuration(seconds) {
  return seconds >= 60 ? 60 : 30
}

function Flower({ inhale, animKey, paused }) {
  return (
    <div
      className="relative mx-auto mt-4 aspect-square w-full max-w-[208px]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="presentation">
        <defs>
          <radialGradient id="tc-flower-glow" cx="50%" cy="54%" r="50%">
            <stop offset="0%" stopColor="#2E7D5B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2E7D5B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="tc-petal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8FC9AA" />
            <stop offset="55%" stopColor="#4E9C79" />
            <stop offset="100%" stopColor="#2E7D5B" />
          </linearGradient>
          <linearGradient id="tc-petal-inner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8F5EC" />
            <stop offset="100%" stopColor="#8FC9AA" />
          </linearGradient>
        </defs>

        <circle cx="100" cy="108" r={FLOWER_OPEN_RADIUS} fill="url(#tc-flower-glow)" />

        <g
          key={animKey}
          className={inhale ? 'tc-bloom-in' : 'tc-bloom-out'}
          style={{
            transformOrigin: '100px 108px',
            transformBox: 'view-box',
            animationPlayState: paused ? 'paused' : undefined,
          }}
        >
          {OUTER_ANGLES.map((angle) => (
            <path
              key={`outer-${angle}`}
              d="M100 108 C 82 86, 82 52, 100 26 C 118 52, 118 86, 100 108 Z"
              fill="url(#tc-petal)"
              stroke="#D7EBDD"
              strokeWidth="1.4"
              strokeOpacity="0.7"
              transform={`rotate(${angle} 100 108)`}
            />
          ))}
          {INNER_ANGLES.map((angle) => (
            <path
              key={`inner-${angle}`}
              d="M100 108 C 90 95, 90 74, 100 56 C 110 74, 110 95, 100 108 Z"
              fill="url(#tc-petal-inner)"
              fillOpacity="0.92"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.55"
              transform={`rotate(${angle} 100 108)`}
            />
          ))}
          <circle cx="100" cy="108" r="13" fill="#F4B23E" stroke="#FFF4D6" strokeWidth="2" />
          <circle cx="96.5" cy="104" r="3.5" fill="#FFFBEB" fillOpacity="0.8" />
        </g>

        {/* Fixed guides outside the animated group: full-open boundary and smallest size. */}
        <circle
          data-guide="full-open-glow"
          cx="100"
          cy="108"
          r={FLOWER_OPEN_RADIUS}
          fill="none"
          stroke="#2E7D5B"
          strokeOpacity="0.2"
          strokeWidth="7"
        />
        <circle
          data-guide="full-open"
          cx="100"
          cy="108"
          r={FLOWER_OPEN_RADIUS}
          fill="none"
          stroke="#2E7D5B"
          strokeWidth="2.2"
          strokeOpacity="0.85"
        />
        <circle
          data-guide="smallest"
          cx="100"
          cy="108"
          r={FLOWER_SMALL_RADIUS}
          fill="none"
          stroke="#8AA096"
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
}) {
  const { t } = useLanguage()
  const [duration, setDuration] = useState(() =>
    lockDuration ? Math.max(1, Math.round(seconds)) : initialDuration(seconds),
  )
  const [elapsedMs, setElapsedMs] = useState(0)
  const [session, setSession] = useState(0)
  const startRef = useRef(Date.now())
  const pausedAtRef = useRef(null)
  const finishedRef = useRef(false)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (paused) {
      pausedAtRef.current = Date.now()
    } else if (pausedAtRef.current !== null) {
      startRef.current += Date.now() - pausedAtRef.current
      pausedAtRef.current = null
    }
  }, [paused])

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      const elapsed = Date.now() - startRef.current
      setElapsedMs(Math.min(elapsed, duration * 1000))
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [duration, session, paused])

  useEffect(() => {
    if (elapsedMs >= duration * 1000 && !finishedRef.current) {
      finishedRef.current = true
      onDoneRef.current(true)
    }
  }, [elapsedMs, duration])

  function chooseDuration(nextSeconds) {
    if (nextSeconds === duration) return
    startRef.current = Date.now()
    finishedRef.current = false
    setElapsedMs(0)
    setDuration(nextSeconds)
    setSession((current) => current + 1)
  }

  function handleSkip() {
    if (finishedRef.current) return
    finishedRef.current = true
    onDoneRef.current(false)
  }

  const totalMs = duration * 1000
  const clamped = Math.min(elapsedMs, totalMs)
  const phaseIndex = Math.floor(clamped / PHASE_MS)
  const inhale = phaseIndex % 2 === 0
  const totalBreaths = duration / 10
  const breathNumber = Math.min(totalBreaths, Math.floor(clamped / CYCLE_MS) + 1)
  const secondsLeft = Math.max(0, Math.ceil((totalMs - clamped) / 1000))
  const progress = (clamped / totalMs) * 100
  const eyebrowText = eyebrow ?? t('breathing.pause.eyebrow')
  const hintText = hint ?? t('breathing.pause.hint')

  return (
    <section
      aria-label={t('breathing.pause.aria')}
      className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-center text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8"
    >
      <style>{FLOWER_CSS}</style>

      <p className="text-sm font-semibold text-[#2E7D5B]">{eyebrowText}</p>
      <h1 className="mt-3 text-3xl font-semibold text-[#18392B]" aria-live="polite">
        {inhale ? t('breathing.in') : t('breathing.out')}
      </h1>

      <Flower inhale={inhale} animKey={`${session}-${phaseIndex}`} paused={paused} />

      <p className="mt-4 text-sm leading-6 text-[#5E7A6B]">{t('breathing.flower')}</p>

      <p className="mx-auto mt-4 w-fit rounded-full border border-[#F4B23E] bg-[#FFF7E6] px-4 py-1.5 text-sm text-[#18392B]">
        {t('breathing.comfort')}
      </p>

      {!lockDuration && (
        <div
          className="mt-5 grid grid-cols-2 gap-2"
          role="group"
          aria-label={t('breathing.sessionLength')}
        >
          {DURATIONS.map((option) => {
            const active = duration === option.seconds
            return (
              <button
                key={option.seconds}
                type="button"
                aria-pressed={active}
                onClick={() => chooseDuration(option.seconds)}
                className={
                  active
                    ? 'rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] px-3 py-2.5 text-center text-[#18392B] transition'
                    : 'rounded-xl border border-[#CFE0D5] bg-white px-3 py-2.5 text-center text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]'
                }
              >
                <span className="block text-base font-semibold">{t(option.labelKey)}</span>
                <span className={`mt-0.5 block text-xs ${active ? 'text-[#2E7D5B]' : 'text-[#70897B]'}`}>
                  {t(option.breathsKey)}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm text-[#5E7A6B]">
          <span>{t('breathing.breathOf', { current: breathNumber, total: totalBreaths })}</span>
          <span>{t('breathing.secondsLeft', { seconds: secondsLeft })}</span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-[#E3EEE6]"
          role="progressbar"
          aria-label={t('breathing.progress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="h-full rounded-full bg-[#2E7D5B] transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="mt-6 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-3.5 font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
      >
        {t('breathing.skip')}
      </button>
      <p className="mt-3 text-center text-sm text-[#70897B]">{hintText}</p>
    </section>
  )
}

export default BreathingPause
