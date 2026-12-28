import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import HowToPlay from '../components/HowToPlay'
import ReflectionQuestion from '../components/ReflectionQuestion'
import { saveGameResult } from '../gameSessions'
import { isSoundMuted, onSoundMuteChange, playSound } from '../sounds'
import {
  buildTrials,
  classifyTrial,
  DISK_COLOURS,
  GAME_ID,
  scoreRedDisk,
  TOTAL_TRIALS,
} from '../games/redDiskLogic'
import { useLanguage } from '../LanguageContext'

const ARENA_W = 400
const ARENA_H = 220
const TURRET_X = 200
const TURRET_Y = 198
const MUTE_KEY = 'red_disk_muted'

const DISK_SHADE = {
  red: {
    bg: 'radial-gradient(ellipse at 32% 24%, #FFE4DE 0%, #FF6B62 38%, #D94150 76%, #A52D43 100%)',
    border: '#FFF0E8',
    shadow: '0 9px 18px rgba(78, 70, 88, 0.24), inset -5px -7px 10px rgba(130, 32, 54, 0.2)',
  },
  blue: {
    bg: 'radial-gradient(ellipse at 32% 24%, #E0F5FF 0%, #58BDEB 38%, #3189CE 76%, #2465A9 100%)',
    border: '#E8FAFF',
    shadow: '0 9px 18px rgba(78, 70, 88, 0.22), inset -5px -7px 10px rgba(27, 86, 145, 0.2)',
  },
  green: {
    bg: 'radial-gradient(ellipse at 32% 24%, #E4FFE8 0%, #78D98B 38%, #45AF70 76%, #2C8057 100%)',
    border: '#F0FFF0',
    shadow: '0 9px 18px rgba(78, 70, 88, 0.22), inset -5px -7px 10px rgba(30, 94, 62, 0.2)',
  },
}

const ARENA_CSS = `
.rd-barrel {
  transform-box: fill-box;
  transform-origin: 50% 82%;
  transition: transform 95ms cubic-bezier(0.22, 1, 0.36, 1);
}
.rd-recoil {
  transition: transform 80ms ease-out;
}
@keyframes rd-balloon-in {
  0% { opacity: 0; transform: translateY(13px) rotate(-8deg) scale(.78); }
  65% { opacity: 1; transform: translateY(-3px) rotate(4deg) scale(1.04); }
  100% { opacity: 1; transform: translateY(0) rotate(0) scale(1); }
}
@keyframes rd-balloon-float {
  0%, 100% { transform: translateY(0) rotate(-2deg); }
  50% { transform: translateY(-3px) rotate(2deg); }
}
.rd-balloon-body {
  position: absolute;
  top: 4px;
  left: 50%;
  width: 60px;
  height: 68px;
  transform: translateX(-50%);
  border: 1px solid var(--balloon-border);
  border-radius: 50% 50% 47% 47% / 46% 46% 42% 42%;
  background: var(--balloon-fill);
  box-shadow: var(--balloon-shadow);
  animation: rd-balloon-in 360ms cubic-bezier(.2,.8,.2,1) both, rd-balloon-float 1.8s ease-in-out 360ms infinite;
}
.rd-balloon-body::after {
  position: absolute;
  bottom: -4px;
  left: 50%;
  width: 8px;
  height: 7px;
  content: "";
  background: var(--balloon-knot);
  clip-path: polygon(0 0, 100% 0, 50% 100%);
  transform: translateX(-50%);
}
.rd-balloon-shine {
  position: absolute;
  top: 12px;
  left: 11px;
  width: 9px;
  height: 22px;
  border-radius: 999px;
  background: rgba(255,255,255,.62);
  transform: rotate(18deg);
}
.rd-balloon-string {
  position: absolute;
  top: 70px;
  left: 50%;
  width: 1px;
  height: 12px;
  background: rgba(102, 110, 117, .42);
  transform: translateX(-50%);
}
@keyframes rd-balloon-pop {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(.2) rotate(18deg); }
}
@keyframes rd-balloon-away {
  0% { opacity: .8; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, calc(-50% - 24px)) scale(.92); }
}
.rd-balloon-ghost {
  position: absolute;
  width: 60px;
  height: 68px;
  border: 1px solid var(--balloon-border);
  border-radius: 50% 50% 47% 47% / 46% 46% 42% 42%;
  background: var(--balloon-fill);
  box-shadow: var(--balloon-shadow);
  animation: rd-balloon-away 360ms ease-out forwards;
}
.rd-hit-balloon {
  position: absolute;
  top: -34px;
  left: -30px;
  width: 60px;
  height: 68px;
  border: 1px solid var(--balloon-border);
  border-radius: 50% 50% 47% 47% / 46% 46% 42% 42%;
  background: var(--balloon-fill);
  box-shadow: var(--balloon-shadow);
  animation: rd-balloon-pop 300ms ease-in forwards;
}
@keyframes rd-arena-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-3px); }
  50% { transform: translateX(3px); }
  75% { transform: translateX(-2px); }
}
.rd-arena-shake { animation: rd-arena-shake 220ms ease-out; }
@keyframes rd-miss-float {
  to { opacity: 0; transform: translateY(-12px); }
}
@keyframes rd-puff {
  0% { opacity: .8; transform: translate(-50%,-50%) scale(.35); }
  100% { opacity: 0; transform: translate(-50%,-50%) scale(1.5); }
}
.rd-grey-puff {
  position: absolute;
  width: 62px;
  height: 52px;
  border-radius: 50%;
  background: radial-gradient(ellipse, rgba(118,126,133,.48), rgba(160,168,173,.22) 50%, transparent 72%);
  animation: rd-puff 360ms ease-out forwards;
}
@keyframes rd-ring-burst {
  0% { transform: translate(-50%, -50%) scale(0.55); opacity: 0.9; }
  100% { transform: translate(-50%, -50%) scale(1.7); opacity: 0; }
}
.rd-ring-burst { animation: rd-ring-burst 280ms ease-out forwards; }

@keyframes rd-plus-one {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
  100% { transform: translate(-50%, -145%) scale(1.08); opacity: 0; }
}
.rd-plus-one { animation: rd-plus-one 420ms ease-out forwards; }

@keyframes rd-confetti {
  0% { opacity: 1; transform: rotate(var(--confetti-angle)) translateY(0) scale(1); }
  100% { opacity: 0; transform: rotate(var(--confetti-angle)) translateY(-29px) scale(.55); }
}
.rd-confetti-piece {
  position: absolute;
  top: 0;
  left: 0;
  width: 5px;
  height: 8px;
  border-radius: 2px;
  background: var(--confetti-color);
  animation: rd-confetti 440ms ease-out forwards;
}

@keyframes rd-flash-pop {
  0% { opacity: 0.9; transform: scale(0.75); }
  100% { opacity: 0; transform: scale(1.25); }
}
.rd-flash-pop {
  transform-box: fill-box;
  transform-origin: center;
  animation: rd-flash-pop 120ms ease-out forwards;
}
@media (prefers-reduced-motion: reduce) {
  .rd-barrel, .rd-recoil { transition: none; }
  .rd-balloon-body, .rd-balloon-ghost, .rd-hit-balloon, .rd-grey-puff, .rd-arena-shake,
  .rd-ring-burst, .rd-plus-one, .rd-confetti-piece, .rd-flash-pop { animation: none; }
}
`

function aimAngleFor(xPct, yPct) {
  const dx = (xPct / 100) * ARENA_W - TURRET_X
  const dy = (yPct / 100) * ARENA_H - TURRET_Y
  return Math.round(Math.atan2(dx, -dy) * (180 / Math.PI) * 10) / 10
}

function loadMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function RedDisk() {
  const navigate = useNavigate()
  const { t } = useLanguage()

  const timerRef = useRef(null)
  const countdownTimerRef = useRef(null)
  const fxTimerRef = useRef(null)
  const effectTimerRef = useRef(null)
  const shownAtRef = useRef(0)
  const startTimeRef = useRef(0)
  const reactedRef = useRef(false)
  const outcomesRef = useRef([])
  const savedRef = useRef(false)
  const audioCtxRef = useRef(null)

  const [phase, setPhase] = useState('intro') // intro | countdown | show | gap | breathing | finish
  const [countdown, setCountdown] = useState(3)
  const [trials, setTrials] = useState(() => buildTrials())
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState(null) // hit | miss | falseTap | correctHold
  const [aimAngle, setAimAngle] = useState(0)
  const [recoil, setRecoil] = useState(false)
  const [muzzleFlash, setMuzzleFlash] = useState(false)
  const [diskEffect, setDiskEffect] = useState(null) // { kind: 'hit'|'falseTap'|'miss', xPct, yPct, colour, key }
  const [muted, setMuted] = useState(() => isSoundMuted())
  const [combo, setCombo] = useState(0)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [infoOpen, setInfoOpen] = useState(false)
  const [saveState, setSaveState] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [finalStats, setFinalStats] = useState(null)

  const current = trials[index]

  const getAudioCtx = useCallback(() => {
    if (typeof window === 'undefined') return null
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    if (!audioCtxRef.current) audioCtxRef.current = new Ctx()
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {})
    }
    return audioCtxRef.current
  }, [])

  const playNotes = useCallback((notes) => {
    if (muted) return
    const ctx = getAudioCtx()
    if (!ctx) return
    const now = ctx.currentTime
    notes.forEach(({ start, end, offset = 0, duration, volume, type = 'sine' }) => {
      const at = now + offset
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(start, at)
      if (end) oscillator.frequency.exponentialRampToValueAtTime(end, at + duration)
      gain.gain.setValueAtTime(volume, at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + duration)
      oscillator.connect(gain).connect(ctx.destination)
      oscillator.start(at)
      oscillator.stop(at + duration + 0.01)
    })
  }, [muted, getAudioCtx])

  const playShotSound = useCallback(() => {
    playNotes([{ start: 340, end: 105, duration: 0.11, volume: 0.065, type: 'triangle' }])
  }, [playNotes])

  const playBubblePop = useCallback(() => {
    playNotes([
      { start: 760, end: 340, duration: 0.12, volume: 0.075 },
      { start: 1040, end: 580, offset: 0.035, duration: 0.1, volume: 0.045 },
    ])
  }, [playNotes])

  const playSoftThud = useCallback(() => {
    playNotes([{ start: 155, end: 82, duration: 0.14, volume: 0.045 }])
  }, [playNotes])

  const playComboSound = useCallback(() => {
    playNotes([523.25, 659.25, 783.99, 987.77].map((start, index) => ({
      start,
      offset: index * 0.065,
      duration: 0.2,
      volume: 0.06,
    })))
  }, [playNotes])

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      try {
        localStorage.setItem(MUTE_KEY, next ? '1' : '0')
      } catch {
        // ignore storage errors
      }
      return next
    })
  }, [])

  useEffect(() => onSoundMuteChange(setMuted), [])

  const clearTimers = useCallback(() => {
    clearTimeout(timerRef.current)
    clearTimeout(countdownTimerRef.current)
    clearTimeout(fxTimerRef.current)
    clearTimeout(effectTimerRef.current)
    timerRef.current = null
    countdownTimerRef.current = null
    fxTimerRef.current = null
    effectTimerRef.current = null
  }, [])

  useEffect(() => () => clearTimers(), [clearTimers])

  const saveOnce = useCallback(async (stats, finalPauses) => {
    if (savedRef.current) return
    savedRef.current = true
    setSaveState('saving')
    const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
    try {
      const res = await saveGameResult({
        game: GAME_ID,
        accuracy: stats.accuracy,
        bestLevel: stats.bestLevel,
        durationSec,
        pauses: finalPauses,
      })
      setSessionId(res?.session?.id ?? null)
      setSaveState('saved')
    } catch {
      savedRef.current = false
      setSaveState('error')
    }
  }, [])

  const finishGame = useCallback(
    (finalPauses) => {
      clearTimers()
      playSound('win')
      const stats = scoreRedDisk(outcomesRef.current)
      setFinalStats(stats)
      setPhase('finish')
      saveOnce(stats, finalPauses)
    },
    [clearTimers, saveOnce],
  )

  const triggerDiskEffect = useCallback((effect, ms = 360) => {
    setDiskEffect(effect)
    clearTimeout(effectTimerRef.current)
    effectTimerRef.current = setTimeout(() => setDiskEffect(null), ms)
  }, [])

  const advanceAfterOutcome = useCallback(
    (kind, nextWrongStreak, nextPauses) => {
      setFeedback(kind)
      if (index + 1 >= TOTAL_TRIALS) {
        timerRef.current = setTimeout(() => finishGame(nextPauses), 340)
        return
      }
      if (nextWrongStreak >= 2) {
        setWrongStreak(0)
        setPauses(nextPauses + 1)
        setPhase('breathing')
        return
      }
      setPhase('gap')
    },
    [finishGame, index],
  )

  // Countdown 3 -> 2 -> 1 -> first trial (pauses if overlay open)
  useEffect(() => {
    if (phase !== 'countdown' || infoOpen) return undefined
    if (countdown <= 0) {
      startTimeRef.current = Date.now()
      reactedRef.current = false
      setIndex(0)
      setFeedback(null)
      setPhase('show')
      return undefined
    }
    countdownTimerRef.current = setTimeout(() => {
      setCountdown((prev) => prev - 1)
    }, 850)
    return () => clearTimeout(countdownTimerRef.current)
  }, [phase, countdown, infoOpen])

  // Disk show timer (pauses if overlay open) + quick turret aim
  useEffect(() => {
    if (phase !== 'show' || !current || infoOpen) return undefined
    shownAtRef.current = performance.now()
    setAimAngle(aimAngleFor(current.xPct, current.yPct))
    timerRef.current = setTimeout(() => {
      if (reactedRef.current) return
      reactedRef.current = true
      const kind = classifyTrial(current.isGo, false)
      outcomesRef.current.push({ isGo: current.isGo, tapped: false, rtMs: null })
      if (kind === 'miss') {
        playSoftThud()
        triggerDiskEffect(
          { kind: 'miss', xPct: current.xPct, yPct: current.yPct, colour: current.colour, key: index },
          320,
        )
      }
      const nextStreak = kind === 'miss' ? wrongStreak + 1 : 0
      setCombo(0)
      setWrongStreak(nextStreak)
      advanceAfterOutcome(kind, nextStreak, pauses)
    }, current.showMs)
    return () => clearTimeout(timerRef.current)
  }, [phase, current, index, infoOpen, wrongStreak, pauses, advanceAfterOutcome, triggerDiskEffect, playSoftThud])

  // Random gap timer 600–1100ms (pauses if overlay open)
  useEffect(() => {
    if (phase !== 'gap' || !current || infoOpen) return undefined
    timerRef.current = setTimeout(() => {
      setFeedback(null)
      reactedRef.current = false
      setIndex((prev) => prev + 1)
      setPhase('show')
    }, current.gapMs)
    return () => clearTimeout(timerRef.current)
  }, [phase, current, infoOpen])

  const handleTap = useCallback(() => {
    if (phase !== 'show' || infoOpen || reactedRef.current || !current) return
    reactedRef.current = true
    clearTimeout(timerRef.current)
    // Score and reaction time captured immediately at press
    const rtMs = Math.max(0, Math.round(performance.now() - shownAtRef.current))
    const kind = classifyTrial(current.isGo, true)
    outcomesRef.current.push({ isGo: current.isGo, tapped: true, rtMs })

    playShotSound()

    setAimAngle(aimAngleFor(current.xPct, current.yPct))
    setRecoil(true)
    setMuzzleFlash(true)
    clearTimeout(fxTimerRef.current)
    fxTimerRef.current = setTimeout(() => {
      setRecoil(false)
      setMuzzleFlash(false)
    }, 120)

    if (kind === 'hit') {
      const nextCombo = combo + 1
      setCombo(nextCombo)
      playBubblePop()
      if (nextCombo >= 5) playComboSound()
      triggerDiskEffect(
        { kind: 'hit', xPct: current.xPct, yPct: current.yPct, colour: current.colour, key: index },
        420,
      )
    } else if (kind === 'falseTap') {
      setCombo(0)
      playSoftThud()
      triggerDiskEffect(
        { kind: 'falseTap', xPct: current.xPct, yPct: current.yPct, colour: current.colour, key: index },
        340,
      )
    }

    if (kind !== 'hit' && kind !== 'falseTap') setCombo(0)
    const nextStreak = kind === 'falseTap' ? wrongStreak + 1 : 0
    setWrongStreak(nextStreak)
    advanceAfterOutcome(kind, nextStreak, pauses)
  }, [
    phase,
    infoOpen,
    current,
    index,
    wrongStreak,
    pauses,
    combo,
    playShotSound,
    playBubblePop,
    playSoftThud,
    playComboSound,
    triggerDiskEffect,
    advanceAfterOutcome,
  ])

  useEffect(() => {
    const onKey = (event) => {
      if (event.code === 'Space') {
        event.preventDefault()
        handleTap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleTap])

  function startGame() {
    clearTimers()
    outcomesRef.current = []
    savedRef.current = false
    reactedRef.current = false
    setTrials(buildTrials())
    setIndex(0)
    setWrongStreak(0)
    setCombo(0)
    setPauses(0)
    setAimAngle(0)
    setRecoil(false)
    setMuzzleFlash(false)
    setDiskEffect(null)
    setFeedback(null)
    setSaveState('idle')
    setSessionId(null)
    setFinalStats(null)
    setCountdown(3)
    setPhase('countdown')
  }

  const diskMeta = current ? DISK_COLOURS[current.colour] : null
  const diskShade = current ? DISK_SHADE[current.colour] : null

  return (
    <main className="tc-game-screen tc-bg-red-disk tc-game-fit-screen px-3 pb-1 pt-1 text-[#2F3033] sm:px-6">
      <div className="tc-game-fit-content mx-auto w-full max-w-[900px]">
        <AppHeader onInfoOpenChange={setInfoOpen} />

        {phase === 'intro' && (
          <HowToPlay
            area="focus"
            accent="#5B32C9"
            eyebrow={t('redDisk.title')}
            titleKey="redDisk.subtitle"
            stepKeys={['redDisk.rule1', 'redDisk.rule2', 'redDisk.rule3']}
            onStart={startGame}
            onClose={() => window.location.assign('/home')}
          />
        )}

        {phase === 'countdown' && (
          <section className="np-card tc-page-enter mt-3 flex min-h-[260px] flex-col items-center justify-center p-6 text-center">
            <p className="text-sm font-semibold text-[#56585D]">{t('redDisk.title')}</p>
            <p className="mt-3 text-8xl font-extrabold text-[#5E725F]">{countdown > 0 ? countdown : '!'}</p>
          </section>
        )}

        {phase === 'breathing' && (
          <div className="mt-3">
            <BreathingPause
              seconds={20}
              paused={infoOpen}
              recovery
              onDone={() => {
                setFeedback(null)
                reactedRef.current = false
                setIndex((prev) => prev + 1)
                setPhase('show')
              }}
            />
          </div>
        )}

        {(phase === 'show' || phase === 'gap') && (
          <section className="np-card tc-page-enter tc-game-fit-panel mt-0 flex min-h-0 flex-1 flex-col justify-center p-3 sm:p-4">
            <style>{ARENA_CSS}</style>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-lg font-bold text-[#5E725F] sm:text-xl">{t('redDisk.title')}</h1>
              <div className="flex items-center gap-2">
                {combo > 0 && <span className="np-badge !py-0.5 text-xs">🔥 {combo}</span>}
                <span className="np-badge !py-0.5 text-xs">
                  {t('common.roundOf', { current: index + 1, total: TOTAL_TRIALS })}
                </span>
              </div>
            </div>

            {/* Balloons stay above the launcher so every target remains easy to tap. */}
            <div
              className={`tc-red-disk-arena relative mt-2 w-full overflow-hidden rounded-2xl border border-[#E6D7C8] select-none ${diskEffect?.kind === 'falseTap' ? 'rd-arena-shake' : ''}`}
              style={{
                background: 'linear-gradient(180deg, #326FA8 0%, #86C9DC 70%, #DBEFCF 100%)',
                boxShadow: 'inset 0 -12px 22px rgba(78, 136, 89, .12)',
              }}
            >
              <svg
                viewBox={`0 0 ${ARENA_W} ${ARENA_H}`}
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle cx="690" cy="58" r="31" fill="#FFF2AE" opacity=".92" />
                <path d="M66 79c-5-17 20-30 34-17 8-20 41-15 44 6 22-4 30 25 8 31H82c-12 0-19-9-16-20Z" fill="#F5FCF9" opacity=".75" />
                <path d="M0 225c90-30 170-18 252 3 82 20 154 16 243-8 103-29 205-27 305 1v139H0Z" fill="#A8D49A" />
                <path d="M0 270c113-18 229-5 338 5 146 13 277-22 462-9v94H0Z" fill="#8CC47D" />
                <path d="M0 303c128-19 241 10 371 7 162-4 274-23 429-5v55H0Z" fill="#79B96F" />
                <path d="M0 270H800" stroke="#B6DFA6" strokeWidth="4" opacity=".8" />

                <g className="rd-barrel" style={{ transform: `rotate(${aimAngle}deg)` }}>
                  <g className="rd-recoil" style={{ transform: recoil ? 'translateY(4px)' : 'translateY(0)' }}>
                    {muzzleFlash && (
                      <circle cx={TURRET_X} cy={TURRET_Y - 43} r="8" fill="#FFF1AA" className="rd-flash-pop" />
                    )}
                    <rect
                      x={TURRET_X - 10}
                      y={TURRET_Y - 43}
                      width="20"
                      height="39"
                      rx="7"
                      fill="#9A6545"
                      stroke="#68432F"
                      strokeWidth="2"
                    />
                    <rect x={TURRET_X - 12} y={TURRET_Y - 43} width="24" height="7" rx="2.5" fill="#E2BC73" stroke="#A57D3F" strokeWidth="1.5" />
                    <rect x={TURRET_X - 11} y={TURRET_Y - 14} width="22" height="8" rx="3" fill="#D9B66E" stroke="#9D773A" strokeWidth="1.5" />
                  </g>
                </g>

                <path d={`M${TURRET_X - 39} ${TURRET_Y + 32} Q${TURRET_X} ${TURRET_Y + 4} ${TURRET_X + 39} ${TURRET_Y + 32} L${TURRET_X + 31} ${TURRET_Y + 48} H${TURRET_X - 31}Z`} fill="#986341" stroke="#69432F" strokeWidth="3" />
                <path d={`M${TURRET_X - 35} ${TURRET_Y + 30} Q${TURRET_X} ${TURRET_Y + 7} ${TURRET_X + 35} ${TURRET_Y + 30}`} fill="none" stroke="#E4C27B" strokeWidth="4" />
                <circle cx={TURRET_X} cy={TURRET_Y} r="18" fill="#B98456" stroke="#795136" strokeWidth="3" />
                <circle cx={TURRET_X} cy={TURRET_Y} r="8" fill="#E2BC73" stroke="#9D773A" strokeWidth="2" />
              </svg>

              {/* Glossy colored balloons; only red is a target. */}
              {phase === 'show' && diskMeta && diskShade && (
                <button
                  type="button"
                  aria-label={`${current.colour} balloon`}
                  onClick={handleTap}
                  className="absolute h-[88px] w-[68px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform active:scale-90"
                  style={{
                    left: `${current.xPct}%`,
                    top: `${current.yPct}%`,
                    '--balloon-fill': diskShade.bg,
                    '--balloon-border': diskShade.border,
                    '--balloon-shadow': diskShade.shadow,
                    '--balloon-knot': current.colour === 'red' ? '#D94150' : current.colour === 'blue' ? '#3189CE' : '#45AF70',
                  }}
                >
                  <span className="rd-balloon-body"><span className="rd-balloon-shine" /></span>
                  <span className="rd-balloon-string" />
                </button>
              )}

              {/* Pop burst, confetti, point, and combo feedback. */}
              {diskEffect?.kind === 'hit' && (
                <div
                  key={`hit-${diskEffect.key}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute"
                  style={{
                    left: `${diskEffect.xPct}%`,
                    top: `${diskEffect.yPct}%`,
                    transform: 'translate(-50%, -50%)',
                    '--balloon-fill': DISK_SHADE.red.bg,
                    '--balloon-border': DISK_SHADE.red.border,
                    '--balloon-shadow': DISK_SHADE.red.shadow,
                  }}
                >
                  <span className="rd-hit-balloon"><span className="rd-balloon-shine" /></span>
                  <span
                    className="rd-ring-burst absolute -left-7 -top-7 h-14 w-14 rounded-full border-2 border-[#FFE38A]"
                  />
                  <span
                    className="rd-plus-one absolute -left-3 -top-9 text-xl font-extrabold text-[#258F69] drop-shadow"
                  >
                    +1
                  </span>
                  {['#FFE38A', '#FF8B79', '#8CE0AD', '#FFFFFF', '#B4E5FF', '#F6A9D7'].map((color, index) => (
                    <span
                      key={color}
                      className="rd-confetti-piece"
                      style={{
                        '--confetti-color': color,
                        '--confetti-angle': `${index * 60}deg`,
                        transform: `rotate(${index * 60}deg)`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Incorrect balloons leave a soft grey puff. */}
              {diskEffect?.kind === 'falseTap' && (
                <span
                  key={`false-${diskEffect.key}`}
                  aria-hidden="true"
                  className="rd-grey-puff pointer-events-none"
                  style={{
                    left: `${diskEffect.xPct}%`,
                    top: `${diskEffect.yPct}%`,
                  }}
                />
              )}

              {/* A missed target floats gently away. */}
              {diskEffect?.kind === 'miss' && (
                <div
                  key={`miss-${diskEffect.key}`}
                  aria-hidden="true"
                  className="rd-balloon-ghost pointer-events-none"
                  style={{
                    left: `${diskEffect.xPct}%`,
                    top: `${diskEffect.yPct}%`,
                    '--balloon-fill': DISK_SHADE.red.bg,
                    '--balloon-border': DISK_SHADE.red.border,
                    '--balloon-shadow': DISK_SHADE.red.shadow,
                  }}
                >
                  <span className="rd-balloon-shine" />
                </div>
              )}
            </div>

            <div className="mt-1.5 h-5 text-center text-sm font-bold" role="status" aria-live="polite">
              {feedback === 'hit' && (
                <span className="text-[#1F8A64]">
                  {combo >= 5 ? `🔥 ${t('redDisk.onFire')}` : t('redDisk.nice')}
                </span>
              )}
              {feedback === 'correctHold' && <span className="text-[#5E725F]">✓ {t('redDisk.hold')}</span>}
              {feedback === 'miss' && <span className="text-[#8A6A51]">{t('redDisk.missed')}</span>}
              {feedback === 'falseTap' && <span className="text-[#8A6A51]">{t('redDisk.notThatOne')}</span>}
            </div>

            <button
              type="button"
              onClick={handleTap}
              className="np-btn np-btn-primary mx-auto mt-1 flex min-h-[44px] w-full max-w-xs py-2.5 text-base font-bold tracking-wide active:scale-95"
            >
              🎯 {t('redDisk.fire')}
            </button>
            <p className="mt-1 text-center text-xs text-[#56585D]">{t('redDisk.spaceHint')}</p>
          </section>
        )}

        {phase === 'finish' && finalStats && (
          <section className="np-card tc-page-enter mt-4 p-5 text-center sm:p-6">
            <p className="text-4xl" aria-hidden="true">🎯</p>
            <h2 className="mt-2 text-2xl font-bold">{t('redDisk.finishTitle')}</h2>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="np-inset p-3">
                <p className="text-xs text-[#56585D]">{t('common.accuracy')}</p>
                <p className="text-xl font-bold text-[#5E725F]">{finalStats.accuracy}%</p>
              </div>
              <div className="np-inset p-3">
                <p className="text-xs text-[#56585D]">{t('redDisk.hits')}</p>
                <p className="text-xl font-bold text-[#1F8A64]">{finalStats.hits}</p>
              </div>
              <div className="np-inset p-3">
                <p className="text-xs text-[#56585D]">{t('redDisk.miss')}</p>
                <p className="text-xl font-bold text-[#B54B4B]">{finalStats.misses}</p>
              </div>
              <div className="np-inset p-3">
                <p className="text-xs text-[#56585D]">{t('redDisk.falseFire')}</p>
                <p className="text-xl font-bold text-[#B54B4B]">{finalStats.falseTaps}</p>
              </div>
              <div className="np-inset col-span-2 p-3 sm:col-span-2">
                <p className="text-xs text-[#56585D]">{t('redDisk.avgReaction')}</p>
                <p className="text-xl font-bold text-[#6F5B7E]">
                  {finalStats.avgReactionMs > 0 ? `${finalStats.avgReactionMs} ms` : '—'}
                </p>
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
              <button type="button" onClick={startGame} className="np-btn np-btn-primary px-5 py-2.5">
                {t('common.tryAgain')}
              </button>
              <button type="button" onClick={() => navigate('/home')} className="np-btn px-5 py-2.5">
                {t('common.backToHome')}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default RedDisk
