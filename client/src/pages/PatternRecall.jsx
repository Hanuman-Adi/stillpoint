import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import BreathingPause from '../components/BreathingPause'
import { PatternRecallDemo } from '../components/GameDemos'
import HowToPlay from '../components/HowToPlay'
import PixelSparkle from '../components/PixelSparkle'
import ReflectionQuestion from '../components/ReflectionQuestion'
import TimerRunner from '../components/TimerRunner'
import { saveGameResult } from '../gameSessions'
import { playSound } from '../sounds'
import {
  BREATH_SECONDS,
  createPuzzle,
  GAME_ID,
  getSideDots,
  initialMirrorPathState,
  mirrorPathReducer,
  START_LEVEL,
  TOTAL_ROUNDS,
} from '../games/mirrorPathLogic'
import { useLanguage } from '../LanguageContext'

const FEEDBACK_MS = 2000
const MARGIN = 1

const RAY_CSS = `
@keyframes mp-ray-draw {
  from { stroke-dashoffset: 1; }
  to { stroke-dashoffset: 0; }
}
@keyframes mp-orb-pulse {
  0%, 100% { transform: scale(1); opacity: 0.45; }
  50% { transform: scale(1.28); opacity: 0.12; }
}
@keyframes mp-mirror-flash {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 0.9; }
}
.mp-ray-animate {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: mp-ray-draw 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.mp-orb-pulse {
  animation: mp-orb-pulse 1.8s ease-in-out infinite;
  transform-origin: center;
  transform-box: fill-box;
}
.mp-mirror-flash {
  animation: mp-mirror-flash 1.1s ease-in-out infinite;
}
.mp-orb-btn {
  transition: transform 150ms ease, filter 150ms ease;
  transform-origin: center;
  transform-box: fill-box;
}
.mp-orb-btn:hover {
  transform: scale(1.18);
  filter: drop-shadow(0 0 4px rgba(111, 91, 126, 0.45));
}
@media (prefers-reduced-motion: reduce) {
  .mp-orb-pulse, .mp-mirror-flash { animation: none; }
}
`

function getKindMessage(accuracy, t) {
  if (accuracy >= 75) return t('pattern.kind.high')
  if (accuracy >= 50) return t('pattern.kind.mid')
  return t('pattern.kind.low')
}

function getDotCenter(dot, size) {
  if (dot.side === 'top') return { x: MARGIN + dot.col + 0.5, y: MARGIN - 0.5 }
  if (dot.side === 'right') return { x: MARGIN + size + 0.5, y: MARGIN + dot.row + 0.5 }
  if (dot.side === 'bottom') return { x: MARGIN + dot.col + 0.5, y: MARGIN + size + 0.5 }
  return { x: MARGIN - 0.5, y: MARGIN + dot.row + 0.5 }
}

function getEntryArrowPoints(dot, size) {
  let x = MARGIN + dot.col + 0.5
  let y = MARGIN + dot.row + 0.5
  if (dot.side === 'top') y = MARGIN - 0.06
  if (dot.side === 'right') x = MARGIN + size + 0.06
  if (dot.side === 'bottom') y = MARGIN + size + 0.06
  if (dot.side === 'left') x = MARGIN - 0.06

  const tipX = x + dot.dc * 0.28
  const tipY = y + dot.dr * 0.28
  const perpX = -dot.dr
  const perpY = dot.dc
  const backX = x + dot.dc * 0.04
  const backY = y + dot.dr * 0.04

  const p1 = `${tipX},${tipY}`
  const p2 = `${backX + perpX * 0.14},${backY + perpY * 0.14}`
  const p3 = `${backX - perpX * 0.14},${backY - perpY * 0.14}`
  return `${p1} ${p2} ${p3}`
}

function MirrorPathBoard({ puzzle, phase, selectedDot, paused, onSelectDot, t }) {
  const { size, mirrors, entryId, exitId, path } = puzzle
  const viewSize = size + MARGIN * 2
  const dots = useMemo(() => getSideDots(size), [size])
  const showMirrors = phase === 'showing' || phase === 'feedback'
  const showEntry = phase === 'input' || phase === 'feedback'
  const entryDot = dots.find((dot) => dot.id === entryId)

  const rayPoints = useMemo(() => {
    if (!path || path.length === 0) return ''
    return path.map((pt) => `${MARGIN + pt.x},${MARGIN + pt.y}`).join(' ')
  }, [path])

  return (
    <div
      className="np-inset mx-auto mt-3 w-full p-2.5 sm:p-3.5"
      style={{ maxWidth: 'min(380px, calc(100dvh - 15rem))' }}
    >
      <style>{RAY_CSS}</style>
      <svg
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label={`Mirror Path ${size}x${size}`}
      >
        {/* Grid background */}
        <rect
          x={MARGIN}
          y={MARGIN}
          width={size}
          height={size}
          rx={0.14}
          fill="#FFFFFF"
          stroke="#CFC8BA"
          strokeWidth={0.05}
        />

        {/* Grid lines */}
        {Array.from({ length: size - 1 }, (_, i) => (
          <g key={`grid-${i}`}>
            <line
              x1={MARGIN}
              y1={MARGIN + i + 1}
              x2={MARGIN + size}
              y2={MARGIN + i + 1}
              stroke="#E6E1D6"
              strokeWidth={0.03}
            />
            <line
              x1={MARGIN + i + 1}
              y1={MARGIN}
              x2={MARGIN + i + 1}
              y2={MARGIN + size}
              stroke="#E6E1D6"
              strokeWidth={0.03}
            />
          </g>
        ))}

        {/* Mirrors (shown during memorize & reveal) */}
        {showMirrors &&
          mirrors.map((mirror) => {
            const cx = MARGIN + mirror.col + 0.5
            const cy = MARGIN + mirror.row + 0.5
            const pad = 0.3
            const x1 = cx - pad
            const y1 = mirror.type === '/' ? cy + pad : cy - pad
            const x2 = cx + pad
            const y2 = mirror.type === '/' ? cy - pad : cy + pad
            const isHit =
              phase === 'feedback' &&
              puzzle.hitCells.some((cell) => cell.row === mirror.row && cell.col === mirror.col)

            return (
              <g key={`${mirror.row}-${mirror.col}`}>
                {isHit && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={0.34}
                    fill="#34D399"
                    className="mp-mirror-flash"
                    opacity="0.35"
                  />
                )}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isHit ? '#10B981' : '#4C3D59'}
                  strokeWidth={isHit ? 0.16 : 0.13}
                  strokeLinecap="round"
                />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isHit ? '#D1FAE5' : '#C4B5FD'}
                  strokeWidth={0.045}
                  strokeLinecap="round"
                />
              </g>
            )
          })}

        {/* Animated glowing light beam during reveal */}
        {phase === 'feedback' && rayPoints && (
          <g>
            <polyline
              key={`ray-halo-${entryId}-${exitId}`}
              points={rayPoints}
              pathLength="1"
              fill="none"
              stroke="#A78BFA"
              strokeWidth={0.22}
              opacity="0.45"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mp-ray-animate"
              style={{ animationPlayState: paused ? 'paused' : undefined }}
            />
            <polyline
              key={`ray-${entryId}-${exitId}`}
              points={rayPoints}
              pathLength="1"
              fill="none"
              stroke="#6F5B7E"
              strokeWidth={0.09}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mp-ray-animate"
              style={{ animationPlayState: paused ? 'paused' : undefined }}
            />
          </g>
        )}

        {/* Entry arrow */}
        {showEntry && entryDot && (
          <polygon points={getEntryArrowPoints(entryDot, size)} fill="#6F5B7E" />
        )}

        {/* Ball-only glowing side orbs (no numbers!) */}
        {dots.map((dot) => {
          const { x, y } = getDotCenter(dot, size)
          const isEntry = showEntry && dot.id === entryId
          const isExit = phase === 'feedback' && dot.id === exitId
          const isSelectedWrong = phase === 'feedback' && dot.id === selectedDot && dot.id !== exitId
          const interactive = phase === 'input'

          let fill = '#F3EFE6'
          let stroke = '#8B8594'
          let shine = '#FFFFFF'

          if (isEntry) {
            fill = '#6F5B7E'
            stroke = '#4C3D59'
            shine = '#E9D5FF'
          } else if (isExit) {
            fill = '#10B981'
            stroke = '#047857'
            shine = '#D1FAE5'
          } else if (isSelectedWrong) {
            fill = '#EF4444'
            stroke = '#B91C1C'
            shine = '#FEE2E2'
          } else if (interactive) {
            fill = '#EDE9FE'
            stroke = '#7C6891'
          }

          return (
            <g
              key={dot.id}
              data-dot={dot.id}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={interactive ? t('pattern.tile', { number: dot.id }) : undefined}
              className={interactive ? 'mp-orb-btn' : undefined}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={interactive ? () => onSelectDot(dot.id) : undefined}
              onKeyDown={
                interactive
                  ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelectDot(dot.id)
                      }
                    }
                  : undefined
              }
            >
              {(isEntry || isExit) && (
                <circle
                  cx={x}
                  cy={y}
                  r={0.39}
                  fill={isExit ? '#34D399' : '#A78BFA'}
                  className="mp-orb-pulse"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={0.28}
                fill={fill}
                stroke={stroke}
                strokeWidth={interactive ? 0.045 : 0.04}
              />
              {/* Glossy glass-ball specular highlight */}
              <circle
                cx={x - 0.08}
                cy={y - 0.09}
                r={0.085}
                fill={shine}
                opacity={isEntry || isExit || isSelectedWrong ? 0.85 : 0.9}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function ResultScreen({ state, saveStatus, onRetry, sessionId }) {
  const { t } = useLanguage()

  return (
    <section className="np-card mt-4 p-5 text-center sm:p-6">
      <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[var(--tc-plum)]">
        <PixelSparkle className="h-5 w-5" /> {t('game.complete.pattern-recall')}
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-[var(--tc-charcoal)]">{t('game.result.title')}</h1>
      <p className="mt-3 text-base leading-7 text-[var(--tc-muted)]">
        {getKindMessage(state.accuracy, t)}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.accuracy')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">
            {Math.round(state.accuracy)}%
          </p>
        </div>
        <div className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-4">
          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('common.bestLevel')}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">{state.bestLevel}</p>
        </div>
      </div>

      <div className="mt-4 min-h-6" aria-live="polite">
        {saveStatus === 'saving' && (
          <p className="text-sm text-[var(--tc-muted)]">{t('common.savingResult')}</p>
        )}
        {saveStatus === 'saved' && (
          <p className="text-sm text-[var(--tc-plum)]">{t('common.resultSaved')}</p>
        )}
        {saveStatus === 'error' && (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-[#8B2E2E]">
              {t('common.couldNotSave')}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-2 text-sm font-medium text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]"
            >
              {t('common.tryAgain')}
            </button>
          </div>
        )}
      </div>

      <ReflectionQuestion sessionId={sessionId} />

      <Link
        to="/home"
        className="mt-6 block w-full rounded-xl bg-[var(--tc-plum)] px-4 py-4 text-center text-lg font-semibold text-white transition hover:bg-[var(--tc-plum-deep)]"
      >
        {t('common.backToHome')}
      </Link>
    </section>
  )
}

function PatternRecall() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [state, dispatch] = useReducer(mirrorPathReducer, initialMirrorPathState)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [showLeftMs, setShowLeftMs] = useState(null)
  const savedRef = useRef(false)

  useEffect(() => {
    if (state.phase !== 'feedback') return
    if (state.feedback === 'correct') playSound('correct')
    else if (state.feedback === 'wrong') playSound('wrong')
  }, [state.phase, state.round, state.feedback])

  useEffect(() => {
    if (state.phase === 'showing' && state.puzzle) {
      setShowLeftMs(state.puzzle.showMs)
    } else {
      setShowLeftMs(null)
    }
  }, [state.phase, state.round, state.puzzle])

  useEffect(() => {
    if (infoOpen || state.phase !== 'showing' || !state.puzzle || showLeftMs === null) return
    if (showLeftMs <= 0) {
      dispatch({ type: 'BEGIN_INPUT' })
      return
    }
    const step = 100
    const timer = setTimeout(() => {
      setShowLeftMs((prev) => (prev === null ? null : Math.max(0, prev - step)))
    }, step)
    return () => clearTimeout(timer)
  }, [infoOpen, state.phase, state.puzzle, showLeftMs])

  useEffect(() => {
    if (infoOpen || state.phase !== 'feedback') return
    const timer = setTimeout(() => {
      let nextLevel = state.level
      if (state.feedback === 'correct' && state.winsInRow + 1 === 2) {
        nextLevel = Math.min(3, state.level + 1)
      } else if (state.feedback === 'wrong' && state.failsInRow + 1 === 2) {
        nextLevel = Math.max(1, state.level - 1)
      }
      dispatch({
        type: 'RESOLVE_ROUND',
        nextPuzzle: createPuzzle(nextLevel),
        now: Date.now(),
      })
    }, FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [state.phase, state.round, state.feedback, state.level, state.winsInRow, state.failsInRow, infoOpen])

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
      puzzle: createPuzzle(START_LEVEL),
      now: Date.now(),
    })
  }

  const isPlaying =
    (state.phase === 'showing' || state.phase === 'input' || state.phase === 'feedback') &&
    state.puzzle !== null
  const showSecondsLeft = Math.ceil(showLeftMs / 1000)
  const showProgress =
    state.phase === 'showing' && state.puzzle && showLeftMs !== null
      ? ((state.puzzle.showMs - showLeftMs) / state.puzzle.showMs) * 100
      : state.puzzle
        ? 100
        : 0

  return (
    <main className="tc-game-screen tc-bg-mirror-path min-h-dvh px-4 pb-4 pt-1 text-[var(--tc-charcoal)] sm:px-6 sm:pt-2">
      <div className="mx-auto w-full max-w-md lg:max-w-2xl">

        {state.phase === 'intro' && (
          <HowToPlay
            area="memory"
            accent="#007F77"
            eyebrow="Mirror Path"
            titleKey="pattern.howToTitle"
            stepKeys={['pattern.how.1', 'pattern.how.2', 'pattern.how.3']}
            demo={<PatternRecallDemo />}
            onStart={startGame}
            onClose={() => window.location.assign('/home')}
          />
        )}

        {state.phase === 'breathing' && (
          <BreathingPause
            seconds={BREATH_SECONDS}
            paused={infoOpen}
            recovery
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
          <section className="np-card tc-page-enter mt-4 p-4 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xl font-bold text-[var(--tc-plum)] sm:text-2xl">Mirror Path</p>
                <h1 className="mt-1 text-2xl font-semibold text-[var(--tc-charcoal)]">
                  {t('common.roundOf', { current: state.round, total: TOTAL_ROUNDS })}
                </h1>
              </div>
              <div className="np-inset px-3.5 py-2 text-right">
                <p className="text-xs text-[var(--tc-muted)]">{t('common.level')}</p>
                <p className="text-xl font-semibold text-[var(--tc-plum)]">{state.level}</p>
              </div>
            </div>

            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_ROUNDS }, (_, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${
                    index < state.round ? 'bg-[var(--tc-plum)]' : 'bg-[var(--tc-pale-sage)]'
                  }`}
                />
              ))}
            </div>

            <div
              role="status"
              aria-live="polite"
              className="mt-5 flex min-h-10 items-center justify-center text-center"
            >
              {state.phase === 'showing' && (
                <p className="text-lg font-medium text-[var(--tc-plum)]">
                  {t('pattern.watch', { seconds: showSecondsLeft })}
                </p>
              )}
              {state.phase === 'input' && (
                <p className="text-lg font-medium text-[var(--tc-charcoal)]">
                  {t('pattern.yourTurn', { entry: state.puzzle.entryId })}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'correct' && (
                <p className="text-lg font-medium text-[#1F8A64]">
                  {t('pattern.gotIt', { exit: state.puzzle.exitId })}
                </p>
              )}
              {state.phase === 'feedback' && state.feedback === 'wrong' && (
                <p className="text-lg font-medium text-[#8B2E2E]">
                  {t('pattern.notQuite', { exit: state.puzzle.exitId })}
                </p>
              )}
            </div>

            {isPlaying && (
              <div className="mx-auto mt-2 w-full max-w-[360px] sm:max-w-[400px]">
                <TimerRunner
                  progress={showProgress}
                  accent="#007F77"
                  prize="gem"
                  feedback={state.phase === 'feedback' ? state.feedback : null}
                  resetKey={state.round}
                  transitionMs={100}
                />
                <div
                  className={`mt-0 h-2 overflow-hidden rounded-full bg-[var(--tc-pale-sage)] ${
                    state.phase === 'showing' ? '' : 'opacity-0'
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-[#1F8A64] transition-all duration-100 ease-linear"
                    style={{ width: `${100 - showProgress}%` }}
                  />
                </div>
              </div>
            )}

            <MirrorPathBoard
              puzzle={state.puzzle}
              phase={state.phase}
              selectedDot={state.selectedDot}
              paused={infoOpen}
              onSelectDot={(dotId) => dispatch({ type: 'SELECT_DOT', dotId })}
              t={t}
            />

            <p className="mt-4 text-center text-sm text-[var(--tc-faint)]">
              {state.phase === 'showing' && t('pattern.watchAll')}
              {state.phase === 'input' && t('pattern.tapCount')}
              {state.phase === 'feedback' && t('pattern.takeTime')}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}

export default PatternRecall
