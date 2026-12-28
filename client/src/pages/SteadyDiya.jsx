import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import HowToPlay from '../components/HowToPlay'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
import { useLanguage } from '../LanguageContext'

// Three winding SVG paths (viewBox 0 0 360 220)
const LEVELS = [
  {
    level: 1,
    path: 'M 40 110 C 120 40, 240 180, 320 110',
    maxSpeed: 0.24, // px per ms
    pathWidth: 42,
    start: { x: 40, y: 110 },
    goal: { x: 320, y: 110 },
  },
  {
    level: 2,
    path: 'M 40 170 C 90 40, 170 40, 180 110 C 190 180, 270 180, 320 55',
    maxSpeed: 0.2,
    pathWidth: 38,
    start: { x: 40, y: 170 },
    goal: { x: 320, y: 55 },
  },
  {
    level: 3,
    path: 'M 36 110 C 80 30, 130 190, 180 110 C 230 30, 280 190, 324 110',
    maxSpeed: 0.17,
    pathWidth: 34,
    start: { x: 36, y: 110 },
    goal: { x: 324, y: 110 },
  },
]

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function SteadyDiya() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const svgRef = useRef(null)
  const pathRef = useRef(null)
  const lastMoveRef = useRef(null)
  const startTimeRef = useRef(null)

  const [levelIdx, setLevelIdx] = useState(0)
  const [phase, setPhase] = useState('intro') // intro | ready | carrying | out | roundDone | pause | finish
  const [diyaPos, setDiyaPos] = useState(LEVELS[0].start)
  const [speedRatio, setSpeedRatio] = useState(0)
  const [outReason, setOutReason] = useState('')
  const [outCount, setOutCount] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [saveState, setSaveState] = useState('idle')
  const [sessionId, setSessionId] = useState(null)

  const current = LEVELS[levelIdx]

  useEffect(() => {
    setDiyaPos(LEVELS[levelIdx].start)
    setSpeedRatio(0)
    lastMoveRef.current = null
  }, [levelIdx])

  function toSvgPoint(event) {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * 360,
      y: ((event.clientY - rect.top) / rect.height) * 220,
    }
  }

  function isOnPath(pt) {
    const pathEl = pathRef.current
    if (!pathEl) return true
    const total = pathEl.getTotalLength()
    const samples = 48
    const half = current.pathWidth / 2 + 12
    for (let i = 0; i <= samples; i += 1) {
      const p = pathEl.getPointAtLength((i / samples) * total)
      if (dist(pt, p) <= half) return true
    }
    return false
  }

  function handlePointerDown(event) {
    if (phase !== 'ready' && phase !== 'out') return
    const pt = toSvgPoint(event)
    if (!pt) return
    if (dist(pt, current.start) <= 36) {
      event.currentTarget.setPointerCapture?.(event.pointerId)
      if (!startTimeRef.current) startTimeRef.current = Date.now()
      lastMoveRef.current = { x: pt.x, y: pt.y, t: performance.now() }
      setDiyaPos(pt)
      setOutReason('')
      setPhase('carrying')
    }
  }

  function extinguish(reason) {
    playSound('wrong')
    setOutReason(reason)
    setOutCount((c) => {
      const next = c + 1
      if (next % 2 === 0) {
        setPauses((p) => p + 1)
        setPhase('pause')
      } else {
        setPhase('out')
      }
      return next
    })
    setSpeedRatio(0)
    lastMoveRef.current = null
  }

  function handlePointerMove(event) {
    if (phase !== 'carrying') return
    const pt = toSvgPoint(event)
    if (!pt) return

    const now = performance.now()
    const prev = lastMoveRef.current
    if (prev) {
      const dt = Math.max(now - prev.t, 1)
      const speed = dist(pt, prev) / dt
      const ratio = Math.min(speed / current.maxSpeed, 1.4)
      setSpeedRatio(ratio)
      if (speed > current.maxSpeed) {
        extinguish('fast')
        return
      }
    }

    if (!isOnPath(pt)) {
      extinguish('off')
      return
    }

    lastMoveRef.current = { x: pt.x, y: pt.y, t: now }
    setDiyaPos(pt)

    if (dist(pt, current.goal) <= 26) {
      setSpeedRatio(0)
      lastMoveRef.current = null
      if (levelIdx + 1 >= LEVELS.length) {
        finishGame()
      } else {
        setPhase('roundDone')
      }
    }
  }

  function handlePointerUp() {
    if (phase === 'carrying') {
      setDiyaPos(current.start)
      setSpeedRatio(0)
      lastMoveRef.current = null
      setPhase('ready')
    }
  }

  async function finishGame() {
    playSound('win')
    setPhase('finish')
    setSaveState('saving')
    const durationSec = Math.max(
      1,
      Math.round((Date.now() - (startTimeRef.current || Date.now())) / 1000),
    )
    const accuracy = Math.max(30, Math.round(100 - outCount * 12))
    try {
      const saved = await saveGameResult({
        game: 'steady-diya',
        accuracy,
        bestLevel: LEVELS.length,
        durationSec,
        pauses,
      })
      setSessionId(saved?.session?.id ?? null)
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
  }

  const finalAccuracy = Math.max(30, Math.round(100 - outCount * 12))

  return (
    <main className="tc-game-screen tc-bg-steady-diya min-h-dvh px-4 pb-4 pt-1 text-[#2F3033] sm:px-6 sm:pt-2">
      <div className="mx-auto w-full max-w-2xl">
        <AppHeader />

        {phase === 'intro' && (
          <HowToPlay
            area="patience"
            accent="#B0218A"
            eyebrow={t('diya.title')}
            titleKey="diya.subtitle"
            stepKeys={[
              'diya.holdStart',
              'diya.slowDown',
              'diya.offPath',
            ]}
            onStart={() => setPhase('ready')}
            onClose={() => navigate('/home')}
          />
        )}

        <section className="np-card tc-page-enter mt-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold">{t('diya.title')}</h1>
              <p className="mt-1 text-sm text-[#56585D]">{t('diya.subtitle')}</p>
            </div>
            <span className="np-badge">
              {t('common.level')} {current.level}/{LEVELS.length}
            </span>
          </div>

          {phase === 'pause' && (
            <div className="mt-5">
              <BreathingPause
                seconds={20}
                recovery
                onDone={() => {
                  setDiyaPos(current.start)
                  setPhase('ready')
                }}
              />
            </div>
          )}

          {phase === 'finish' && (
            <div className="mt-6 text-center">
              <p className="text-4xl" aria-hidden="true">🪔</p>
              <h2 className="mt-2 text-2xl font-bold">{t('diya.finishTitle')}</h2>
              <p className="mt-1 text-sm text-[#56585D]">{t('diya.finishHint')}</p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.accuracy')}</p>
                  <p className="text-xl font-bold text-[#6F5B7E]">{finalAccuracy}%</p>
                </div>
                <div className="np-inset p-3">
                  <p className="text-xs text-[#56585D]">{t('common.bestLevel')}</p>
                  <p className="text-xl font-bold text-[#5E725F]">{LEVELS.length}</p>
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
              <ReflectionQuestion sessionId={sessionId} />
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLevelIdx(0)
                    setOutCount(0)
                    setPauses(0)
                    setSaveState('idle')
                    setSessionId(null)
                    startTimeRef.current = null
                    setPhase('ready')
                  }}
                  className="np-btn np-btn-primary px-5 py-2.5"
                >
                  {t('common.tryAgain')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="np-btn px-5 py-2.5"
                >
                  {t('common.backToHome')}
                </button>
              </div>
            </div>
          )}

          {phase !== 'pause' && phase !== 'finish' && (
            <>
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#56585D]">
                  <span>{t('diya.pace')}</span>
                  <span>
                    {phase === 'carrying'
                      ? speedRatio > 0.72
                        ? t('diya.slowDown')
                        : t('diya.steady')
                      : t('diya.holdStart')}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6EEE7]">
                  <div
                    className="h-full rounded-full transition-all duration-75"
                    style={{
                      width: `${Math.min(100, Math.round(speedRatio * 100))}%`,
                      backgroundColor:
                        speedRatio > 0.78 ? '#C95A5A' : speedRatio > 0.55 ? '#D69A4A' : '#5E725F',
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-[#E0DBD0] bg-[#FAF6EE] touch-none select-none">
                <svg
                  ref={svgRef}
                  viewBox="0 0 360 220"
                  className="block w-full cursor-pointer"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                >
                  <path
                    ref={pathRef}
                    d={current.path}
                    fill="none"
                    stroke="#E0DBD0"
                    strokeWidth={current.pathWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={current.path}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={current.pathWidth - 8}
                    strokeLinecap="round"
                  />
                  <path
                    d={current.path}
                    fill="none"
                    stroke="#C7C1B5"
                    strokeWidth="2"
                    strokeDasharray="6 8"
                    strokeLinecap="round"
                  />

                  {/* Goal shrine */}
                  <circle cx={current.goal.x} cy={current.goal.y} r="18" fill="#E6EEE7" stroke="#5E725F" strokeWidth="2.5" />
                  <text x={current.goal.x} y={current.goal.y + 5} textAnchor="middle" fontSize="14">
                    ✨
                  </text>

                  {/* Start marker */}
                  <circle cx={current.start.x} cy={current.start.y} r="16" fill="#EEE8F2" stroke="#6F5B7E" strokeWidth="2" strokeDasharray="4 3" />

                  {/* Diya lamp */}
                  <g transform={`translate(${diyaPos.x}, ${diyaPos.y})`}>
                    {phase !== 'out' && (
                      <>
                        <circle r="22" fill="#F6C873" opacity="0.28" />
                        <path
                          d="M0 -18 C5 -10, 6 -4, 0 -1 C-6 -4, -5 -10, 0 -18 Z"
                          fill={speedRatio > 0.75 ? '#D96B43' : '#F2A93B'}
                        />
                        <path d="M0 -13 C2 -9, 2.5 -5, 0 -3 C-2.5 -5, -2 -9, 0 -13 Z" fill="#FFF3C4" />
                      </>
                    )}
                    <ellipse cx="0" cy="4" rx="13" ry="6" fill="#8C5332" />
                    <ellipse cx="0" cy="2" rx="11" ry="3.5" fill="#B56E45" />
                  </g>
                </svg>
              </div>

              {phase === 'out' && (
                <p role="status" className="mt-3 rounded-xl bg-[#FDF0F0] px-3 py-2 text-center text-sm font-medium text-[#8B2E2E]">
                  {outReason === 'fast' ? t('diya.tooFast') : t('diya.offPath')}
                </p>
              )}

              {phase === 'roundDone' && (
                <div className="mt-4 flex flex-col items-center gap-3 text-center">
                  <p className="text-sm font-semibold text-[#5E725F]">{t('diya.levelClear')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLevelIdx((i) => i + 1)
                      setPhase('ready')
                    }}
                    className="np-btn np-btn-primary px-6 py-2.5"
                  >
                    {t('common.next')}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default SteadyDiya
