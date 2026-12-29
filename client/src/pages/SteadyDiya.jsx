import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BreathingPause from '../components/BreathingPause'
import GameShell from '../components/GameShell'
import HowToPlay from '../components/HowToPlay'
import ReflectionQuestion from '../components/ReflectionQuestion'
import ProgressGraph from '../components/ProgressGraph'
import ResultCard from '../components/ResultCard'
import { saveGameResult } from '../gameSessions'
import { isSoundMuted, onSoundMuteChange, playSound } from '../sounds'
import { steadyDiyaAccuracy } from '../gameAccuracy'
import { useLanguage } from '../LanguageContext'
import { resetBreathingBreak } from '../gameBreathingBreaks'

const GAME_ID = 'steady-diya'

const VIEW_WIDTH = 360
const VIEW_HEIGHT = 220
const LEVEL_COUNT = 3

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function buildLevels() {
  const difficulty = [28, 44, 58]
  const pathWidths = [64, 58, 52]
  const maxSpeeds = [0.58, 0.5, 0.42]
  const anchorCounts = [5, 6, 7]

  return Array.from({ length: LEVEL_COUNT }, (_, index) => {
    const spread = difficulty[index]
    const anchors = Array.from({ length: anchorCounts[index] }, (_, anchorIndex) => {
      const progress = anchorIndex / (anchorCounts[index] - 1)
      const endpoint = anchorIndex === 0 || anchorIndex === anchorCounts[index] - 1
      return {
        x: 28 + progress * 304,
        y: endpoint
          ? randomBetween(102, 118)
          : randomBetween(110 - spread, 110 + spread),
      }
    })

    const path = anchors.slice(0, -1).reduce((segments, start, segmentIndex) => {
      const end = anchors[segmentIndex + 1]
      const dx = end.x - start.x
      const dy = end.y - start.y
      const bend = randomBetween(-12, 12)
      return `${segments} C ${start.x + dx / 3} ${start.y + dy / 3 + bend}, ${end.x - dx / 3} ${end.y - dy / 3 + bend}, ${end.x} ${end.y}`
    }, `M ${anchors[0].x} ${anchors[0].y}`)

    const stones = Array.from({ length: 12 }, () => ({
      x: randomBetween(12, 348),
      y: Math.random() < 0.5 ? randomBetween(12, 38) : randomBetween(182, 208),
      rx: randomBetween(3, 7),
      ry: randomBetween(2, 4),
      rotate: randomBetween(-25, 25),
    }))
    const grass = Array.from({ length: 20 }, () => ({
      x: randomBetween(8, 352),
      y: Math.random() < 0.5 ? randomBetween(20, 46) : randomBetween(174, 200),
      rotate: randomBetween(-35, 35),
    }))
    const stars = Array.from({ length: 24 }, () => ({
      x: randomBetween(8, 352),
      y: randomBetween(8, 72),
      radius: randomBetween(0.7, 1.8),
      opacity: randomBetween(0.35, 0.9),
    }))
    const diyas = anchors.slice(1, -1).filter((_, diyaIndex) => diyaIndex % 2 === 0).map((anchor, diyaIndex) => {
      const previous = anchors[anchors.indexOf(anchor) - 1]
      const next = anchors[anchors.indexOf(anchor) + 1]
      const dx = next.x - previous.x
      const dy = next.y - previous.y
      const length = Math.hypot(dx, dy) || 1
      const side = diyaIndex % 2 === 0 ? 1 : -1
      return {
        x: Math.max(15, Math.min(345, anchor.x - (dy / length) * 48 * side)),
        y: Math.max(18, Math.min(202, anchor.y + (dx / length) * 48 * side)),
      }
    })

    return {
      level: index + 1,
      path,
      pathWidth: pathWidths[index],
      maxSpeed: maxSpeeds[index],
      start: anchors[0],
      goal: anchors[anchors.length - 1],
      stones,
      grass,
      stars,
      diyas,
    }
  })
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function SteadyDiya() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const svgRef = useRef(null)
  const pathRef = useRef(null)
  const lastMoveRef = useRef(null)
  const targetPosRef = useRef({ x: 36, y: 110 })
  const lampPosRef = useRef({ x: 36, y: 110 })
  const startTimeRef = useRef(null)
  const warningTimerRef = useRef(null)
  const failureStartedRef = useRef(false)
  const savedAttemptRef = useRef(false)
  const completedLevelRef = useRef(null)
  const furthestProgressRef = useRef(0)
  const pointerModeRef = useRef(false)
  const pointerMovedRef = useRef(false)
  const pointerOriginRef = useRef(null)
  const tapArmedRef = useRef(false)
  const windDirectionRef = useRef(1)
  const heldArrowKeysRef = useRef(new Set())
  const audioBusRef = useRef(null)
  const windRef = useRef(null)

  const [levels, setLevels] = useState(buildLevels)
  const [levelIdx, setLevelIdx] = useState(0)
  const [phase, setPhase] = useState('intro')
  const [diyaPos, setDiyaPos] = useState(() => levels[0].start)
  const [speedRatio, setSpeedRatio] = useState(0)
  const [outReason, setOutReason] = useState('')
  const [outCount, setOutCount] = useState(0)
  const [pauses, setPauses] = useState(0)
  const [saveState, setSaveState] = useState('idle')
  const [sessionId, setSessionId] = useState(null)
  const [resultAccuracy, setResultAccuracy] = useState(0)
  const [resultDuration, setResultDuration] = useState(1)
  const [muted, setMuted] = useState(() => isSoundMuted())
  const [smokeKey, setSmokeKey] = useState(0)

  const current = levels[levelIdx]
  const hasFailed = phase === 'failed' || phase === 'pause'

  function getAudioBus() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return null

    const context = audioBusRef.current?.context || new AudioContextClass()
    if (context.state === 'suspended') context.resume().catch(() => {})
    if (!audioBusRef.current) {
      const limiter = context.createDynamicsCompressor()
      const masterGain = context.createGain()
      limiter.threshold.value = -9
      limiter.knee.value = 0
      limiter.ratio.value = 20
      limiter.attack.value = 0.004
      limiter.release.value = 0.12
      masterGain.gain.value = muted || isSoundMuted() ? 0 : 0.72
      limiter.connect(masterGain).connect(context.destination)
      audioBusRef.current = { context, limiter, masterGain }
    }
    return audioBusRef.current
  }

  function stopWind() {
    const wind = windRef.current
    if (!wind) return
    windRef.current = null
    const now = wind.context.currentTime
    wind.gain.gain.cancelScheduledValues(now)
    wind.gain.gain.setTargetAtTime(0, now, 0.015)
    wind.source.onended = () => {
      wind.source.disconnect()
      wind.source.disconnect()
      wind.filter.disconnect()
      wind.gain.disconnect()
    }
    wind.source.stop(now + 0.08)
  }

  function startWind() {
    if (muted || isSoundMuted() || windRef.current) return
    const bus = getAudioBus()
    if (!bus) return
    const { context } = bus

    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let index = 0; index < channel.length; index += 1) {
      channel[index] = Math.random() * 2 - 1
    }

    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = 420
    filter.Q.value = 0.6
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(bus.limiter)
    source.start()
    windRef.current = { context, source, filter, gain }
  }

  function updateWind(ratio) {
    startWind()
    const wind = windRef.current
    if (!wind) return
    const now = wind.context.currentTime
    wind.filter.frequency.setTargetAtTime(420 + ratio * 1250, now, 0.07)
    wind.gain.gain.setTargetAtTime(0.035 + ratio * 0.12, now, 0.07)
  }

  function playDiyaEffect(kind) {
    if (muted || isSoundMuted()) return
    const bus = getAudioBus()
    if (!bus) return
    const { context, limiter } = bus
    const now = context.currentTime

    function tone(frequency, endFrequency, offset, duration, peak, type = 'sine') {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const start = now + offset
      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, start)
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(peak, start + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      oscillator.connect(gain).connect(limiter)
      oscillator.onended = () => {
        oscillator.disconnect()
        gain.disconnect()
      }
      oscillator.start(start)
      oscillator.stop(start + duration + 0.02)
    }

    function filteredNoise(offset, duration, cutoff, peak) {
      const start = now + offset
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = Math.random() * 2 - 1
      }
      const source = context.createBufferSource()
      const filter = context.createBiquadFilter()
      const gain = context.createGain()
      source.buffer = buffer
      filter.type = 'lowpass'
      filter.frequency.value = cutoff
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(peak, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      source.connect(filter).connect(gain).connect(limiter)
      source.onended = () => {
        source.disconnect()
        filter.disconnect()
        gain.disconnect()
      }
      source.start(start)
      source.stop(start + duration + 0.02)
    }

    if (kind === 'spill') {
      filteredNoise(0, 0.3, 680, 0.13)
      tone(310, 105, 0, 0.42, 0.13, 'triangle')
    } else if (kind === 'puff') {
      filteredNoise(0, 0.22, 1050, 0.15)
      tone(230, 115, 0, 0.25, 0.12, 'triangle')
    } else if (kind === 'success') {
      tone(660, 660, 0, 0.13, 0.1)
      tone(880, 880, 0.1, 0.15, 0.095)
      tone(1175, 1175, 0.21, 0.2, 0.09)
    }
  }

  useEffect(() => onSoundMuteChange(() => {
    const nextMuted = isSoundMuted()
    setMuted(nextMuted)
    if (audioBusRef.current) {
      const { context, masterGain } = audioBusRef.current
      masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.72, context.currentTime, 0.015)
    }
    if (nextMuted) stopWind()
  }), [])

  useEffect(() => {
    const start = levels[levelIdx]?.start
    if (!start) return
    targetPosRef.current = start
    lampPosRef.current = start
    setDiyaPos(start)
    setSpeedRatio(0)
    lastMoveRef.current = null
  }, [levels, levelIdx])

  useEffect(() => {
    if (phase !== 'carrying') {
      stopWind()
      return undefined
    }

    let frameId
    function animateLamp() {
      const currentPos = lampPosRef.current
      const target = targetPosRef.current
      const next = {
        x: currentPos.x + (target.x - currentPos.x) * 0.24,
        y: currentPos.y + (target.y - currentPos.y) * 0.24,
      }
      if (dist(currentPos, target) > 0.12) {
        lampPosRef.current = next
        setDiyaPos(next)
      }
      frameId = window.requestAnimationFrame(animateLamp)
    }

    frameId = window.requestAnimationFrame(animateLamp)
    return () => window.cancelAnimationFrame(frameId)
  }, [phase])

  useEffect(() => {
    if (phase !== 'failed' || saveState === 'saving') return undefined

    function handleRestartKey(event) {
      if (event.key !== 'Enter' || event.target.closest?.('button, input, textarea')) return
      event.preventDefault()
      restartAttempt(false)
    }

    window.addEventListener('keydown', handleRestartKey)
    return () => window.removeEventListener('keydown', handleRestartKey)
  }, [phase, saveState])

  useEffect(() => {
    function handleWindowBlur() {
      stopWind()
    }
    window.addEventListener('blur', handleWindowBlur)
    return () => window.removeEventListener('blur', handleWindowBlur)
  }, [])

  useEffect(() => () => {
    stopWind()
    window.clearTimeout(warningTimerRef.current)
    const bus = audioBusRef.current
    audioBusRef.current = null
    if (bus && bus.context.state !== 'closed') bus.context.close().catch(() => {})
  }, [])

  function toSvgPoint(event) {
    const svg = svgRef.current
    if (!svg) return null
    const matrix = svg.getScreenCTM()
    if (!matrix) return null
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    const svgPoint = point.matrixTransform(matrix.inverse())
    return {
      x: svgPoint.x,
      y: svgPoint.y,
    }
  }

  function isOnPath(point) {
    const pathElement = pathRef.current
    if (!pathElement) return true
    const total = pathElement.getTotalLength()
    const samples = 120
    const radius = current.pathWidth / 2 + 8
    for (let index = 0; index <= samples; index += 1) {
      const pathPoint = pathElement.getPointAtLength((index / samples) * total)
      if (dist(point, pathPoint) <= radius) return true
    }
    return false
  }

  function beginCarry(fromPointer = false) {
    if (!startTimeRef.current) startTimeRef.current = Date.now()
    const start = current.start
    pointerModeRef.current = fromPointer
    pointerMovedRef.current = false
    tapArmedRef.current = false
    targetPosRef.current = start
    lampPosRef.current = start
    setDiyaPos(start)
    setOutReason('')
    setPhase('carrying')
    lastMoveRef.current = { ...start, t: performance.now(), firstMove: true }
    updateWind(0.05)
  }

  async function saveAttempt(accuracy, bestLevel, attemptPauses) {
    if (savedAttemptRef.current) return
    savedAttemptRef.current = true
    setSaveState('saving')
    const durationSec = Math.max(
      1,
      Math.round((Date.now() - (startTimeRef.current || Date.now())) / 1000),
    )
    setResultDuration(durationSec)
    try {
      const saved = await saveGameResult({
        game: 'steady-diya',
        accuracy,
        bestLevel,
        durationSec,
        pauses: attemptPauses,
      })
      setSessionId(saved?.session?.id ?? null)
      setSaveState('saved')
    } catch {
      setSaveState('error')
    }
  }

  function pointProgressOnPath(point) {
    const path = pathRef.current
    if (!path || typeof path.getTotalLength !== 'function') return 0
    const totalLength = path.getTotalLength()
    if (!totalLength) return 0

    let nearestLength = 0
    let nearestDistance = Infinity
    const sampleCount = 100
    for (let index = 0; index <= sampleCount; index += 1) {
      const lengthAtPoint = (index / sampleCount) * totalLength
      const sample = path.getPointAtLength(lengthAtPoint)
      const distance = dist(point, sample)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestLength = lengthAtPoint
      }
    }
    return Math.max(0, Math.min(1, nearestLength / totalLength))
  }

  function finishFailure(reason) {
    setOutReason(reason)
    setSpeedRatio(0)
    setSmokeKey((key) => key + 1)
    playDiyaEffect(reason === 'fast' ? 'puff' : 'spill')
    playSound('wrong')

    const failures = outCount + 1
    const openBreathingPause = failures % 2 === 0
    const nextPauses = pauses + (openBreathingPause ? 1 : 0)
    setOutCount(failures)
    setPauses(nextPauses)
    setPhase(openBreathingPause ? 'pause' : 'failed')
    const failedAccuracy = steadyDiyaAccuracy({
      finished: false,
      progress: furthestProgressRef.current,
    })
    setResultAccuracy(failedAccuracy)
    void saveAttempt(
      failedAccuracy,
      levelIdx + 1,
      nextPauses,
    )
  }

  function startFailure(reason) {
    if (failureStartedRef.current) return
    failureStartedRef.current = true
    pointerModeRef.current = false
    pointerOriginRef.current = null
    tapArmedRef.current = false
    lastMoveRef.current = null
    stopWind()
    setOutReason(reason)

    if (reason === 'fast') {
      setPhase('warning')
      warningTimerRef.current = window.setTimeout(() => finishFailure('fast'), 300)
      return
    }

    finishFailure('off')
  }

  function completeLevel() {
    if (completedLevelRef.current === levelIdx) return
    completedLevelRef.current = levelIdx
    pointerModeRef.current = false
    pointerOriginRef.current = null
    tapArmedRef.current = false
    lastMoveRef.current = null
    setSpeedRatio(0)
    stopWind()
    playDiyaEffect('success')
    playSound('correct')
    const nextProgress = ((levelIdx + 1) / levels.length) * 100
    furthestProgressRef.current = Math.max(furthestProgressRef.current, nextProgress)
    if (levelIdx + 1 >= levels.length) {
      finishGame()
    } else {
      setPhase('roundDone')
    }
  }

  function moveLamp(point, speed) {
    const previousPoint = targetPosRef.current
    if (point.x !== previousPoint.x) {
      windDirectionRef.current = point.x > previousPoint.x ? 1 : -1
    }
    const ratio = Math.min(speed / current.maxSpeed, 1.4)
    setSpeedRatio(ratio)
    updateWind(Math.min(ratio, 1))

    if (speed > current.maxSpeed) {
      targetPosRef.current = point
      lampPosRef.current = point
      setDiyaPos(point)
      startFailure('fast')
      return
    }
    if (!isOnPath(point)) {
      targetPosRef.current = point
      lampPosRef.current = point
      setDiyaPos(point)
      startFailure('off')
      return
    }

    const levelProgress = pointProgressOnPath(point) * 100
    const overallProgress =
      ((levelIdx / levels.length) * 100) +
      (levelProgress / levels.length)
    furthestProgressRef.current = Math.max(furthestProgressRef.current, overallProgress)

    targetPosRef.current = point
    lastMoveRef.current = { ...point, t: performance.now() }
    if (dist(point, current.goal) <= 24) completeLevel()
  }

  function handlePointerDown(event) {
    if (phase !== 'ready' && !(phase === 'carrying' && tapArmedRef.current && !pointerModeRef.current)) return
    const point = toSvgPoint(event)
    if (!point || dist(point, current.start) > 44) return
    event.preventDefault()
    pointerOriginRef.current = point
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    beginCarry(true)
  }

  function handlePointerMove(event) {
    if (phase !== 'carrying' || !pointerModeRef.current) return
    const point = toSvgPoint(event)
    if (!point) return
    if (pointerOriginRef.current && dist(point, pointerOriginRef.current) > 8) {
      pointerMovedRef.current = true
    }

    const now = performance.now()
    const previous = lastMoveRef.current
    if (!previous) return
    const elapsed = Math.max(now - previous.t, 1)
    moveLamp(point, previous.firstMove ? 0 : dist(point, previous) / elapsed)
  }

  function handlePointerUp() {
    if (!pointerModeRef.current) return
    pointerModeRef.current = false
    pointerOriginRef.current = null
    stopWind()
    if (phase === 'carrying') {
      if (!pointerMovedRef.current) {
        targetPosRef.current = current.start
        lampPosRef.current = current.start
        setDiyaPos(current.start)
        setSpeedRatio(0)
        lastMoveRef.current = null
        tapArmedRef.current = true
        return
      }
      pointerMovedRef.current = false
      tapArmedRef.current = false
      targetPosRef.current = current.start
      lampPosRef.current = current.start
      setDiyaPos(current.start)
      setSpeedRatio(0)
      lastMoveRef.current = null
      setPhase('ready')
    }
  }

  function handleKeyDown(event) {
    const directions = {
      ArrowUp: { x: 0, y: -7 },
      ArrowDown: { x: 0, y: 7 },
      ArrowLeft: { x: -7, y: 0 },
      ArrowRight: { x: 7, y: 0 },
    }
    const delta = directions[event.key]
    if (!delta || (phase !== 'ready' && phase !== 'carrying')) return
    event.preventDefault()
    tapArmedRef.current = false
    heldArrowKeysRef.current.add(event.key)
    if (phase === 'ready') beginCarry(false)

    const previous = targetPosRef.current
    const point = {
      x: Math.max(8, Math.min(VIEW_WIDTH - 8, previous.x + delta.x)),
      y: Math.max(8, Math.min(VIEW_HEIGHT - 8, previous.y + delta.y)),
    }
    moveLamp(point, 0.12)
  }

  function handleKeyUp(event) {
    heldArrowKeysRef.current.delete(event.key)
    if (heldArrowKeysRef.current.size === 0) stopWind()
  }

  function restartAttempt(newPath) {
    resetBreathingBreak(GAME_ID)
    stopWind()
    window.clearTimeout(warningTimerRef.current)
    failureStartedRef.current = false
    savedAttemptRef.current = false
    completedLevelRef.current = null
    furthestProgressRef.current = 0
    pointerModeRef.current = false
    pointerMovedRef.current = false
    pointerOriginRef.current = null
    tapArmedRef.current = false
    heldArrowKeysRef.current.clear()
    startTimeRef.current = null
    const nextLevels = newPath ? buildLevels() : levels
    if (newPath) setLevels(nextLevels)
    setLevelIdx(0)
    targetPosRef.current = nextLevels[0].start
    lampPosRef.current = nextLevels[0].start
    setDiyaPos(nextLevels[0].start)
    setSpeedRatio(0)
    setOutReason('')
    setOutCount(0)
    setPauses(0)
    setSaveState('idle')
    setSessionId(null)
    setResultAccuracy(0)
    setPhase('ready')
  }

  async function finishGame() {
    if (savedAttemptRef.current) return
    pointerModeRef.current = false
    stopWind()
    setPhase('finish')
    playSound('win')
    furthestProgressRef.current = 100
    const finishedAccuracy = steadyDiyaAccuracy({
      finished: true,
      progress: 100,
      failures: outCount,
    })
    setResultAccuracy(finishedAccuracy)
    await saveAttempt(
      finishedAccuracy,
      levels.length,
      pauses,
    )
  }
  const finalAccuracy = phase === 'finish' ? resultAccuracy : steadyDiyaAccuracy({
    finished: false,
    progress: furthestProgressRef.current,
  })
  const flameTilt = Math.min(20, speedRatio * 18) * windDirectionRef.current
  const flameDuration = `${Math.max(130, 520 - speedRatio * 260)}ms`

  return (
    <GameShell
      title={t('diya.title')}
      round={`${levelIdx + 1}/${levels.length}`}
      score={`${finalAccuracy}%`}
      roundLabel={t('revArrow.trial')}
      scoreLabel={t('revArrow.score')}
      className="tc-bg-steady-diya px-4 text-[#2F3033] sm:px-6"
      animal="turtle"
      animalPaused={['ready', 'carrying', 'warning', 'roundDone', 'pause'].includes(phase)}
    >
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
            onStart={() => {
              resetBreathingBreak(GAME_ID)
              setPhase('ready')
            }}
            onClose={() => navigate('/home')}
          />
        )}

        <section className="np-card game-shell-content tc-page-enter p-3 sm:p-4">
          {phase !== 'intro' && (
            <p className="mb-2 text-center text-xs text-[#56585D] sm:text-sm">{t('diya.subtitle')}</p>
          )}

          {phase === 'pause' && (
            <div className="mt-5">
              <BreathingPause
                seconds={20}
                recovery
                gameId={GAME_ID}
                onDone={() => setPhase('failed')}
              />
            </div>
          )}

          {phase !== 'pause' && phase !== 'intro' && (
            <>
              <div className="mt-1">
                <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#56585D]">
                  <span>{t('diya.pace')}</span>
                  <span>
                    {phase === 'carrying' || phase === 'warning'
                      ? speedRatio > 0.72
                        ? t('diya.slowDown')
                        : t('diya.steady')
                      : t('diya.holdStart')}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6EEE7]">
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

              <div className="diya-stage-frame mt-1 overflow-hidden rounded-2xl border touch-none select-none">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                  className={`block w-full cursor-pointer ${phase === 'failed' || phase === 'finish' ? 'cursor-default' : ''}`}
                  style={{ maxHeight: 'min(46dvh, 420px)' }}
                  tabIndex={0}
                  role="application"
                  aria-label={t('diya.subtitle')}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={handleKeyDown}
                  onKeyUp={handleKeyUp}
                >
                  <defs>
                    <linearGradient id="diya-soft-pink-sky" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#F9E7EF" />
                      <stop offset="100%" stopColor="#F0D4E1" />
                    </linearGradient>
                  </defs>
                  <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="url(#diya-soft-pink-sky)" />
                  {current.stars.map((star, index) => (
                    <circle
                      key={`star-${index}`}
                      cx={star.x}
                      cy={star.y}
                      r={star.radius}
                      fill="#FFF2C9"
                      opacity={star.opacity}
                    />
                  ))}
                  <path
                    ref={pathRef}
                    d={current.path}
                    fill="none"
                    stroke="#5B4D3D"
                    strokeWidth={current.pathWidth + 8}
                    strokeLinecap="round"
                  />
                  <path
                    d={current.path}
                    fill="none"
                    stroke="#A78554"
                    strokeWidth={current.pathWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d={current.path}
                    fill="none"
                    stroke="#E2C58F"
                    strokeWidth={current.pathWidth - 8}
                    strokeLinecap="round"
                  />
                  <path
                    d={current.path}
                    fill="none"
                    stroke="#7D694D"
                    strokeWidth="2"
                    strokeDasharray="3 9"
                    strokeLinecap="round"
                  />

                  {current.grass.map((blade, index) => (
                    <path
                      key={`grass-${index}`}
                      d={`M ${blade.x} ${blade.y} q -4 -7 -2 -12 M ${blade.x} ${blade.y} q 3 -8 7 -10`}
                      fill="none"
                      stroke="#9CC58E"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      transform={`rotate(${blade.rotate} ${blade.x} ${blade.y})`}
                    />
                  ))}
                  {current.stones.map((stone, index) => (
                    <ellipse
                      key={`stone-${index}`}
                      cx={stone.x}
                      cy={stone.y}
                      rx={stone.rx}
                      ry={stone.ry}
                      fill={index % 2 ? '#87929D' : '#B0B9BE'}
                      stroke="#596875"
                      strokeWidth=".7"
                      transform={`rotate(${stone.rotate} ${stone.x} ${stone.y})`}
                    />
                  ))}

                  {current.diyas.map((lamp, index) => (
                    <g key={`decorative-diya-${index}`} transform={`translate(${lamp.x}, ${lamp.y})`}>
                      <circle r="13" fill="#F7C96A" opacity=".12" />
                      <path d="M -7 2 Q 0 9 7 2 L 5 -1 H -5 Z" fill="#9A5F3C" stroke="#E6B779" strokeWidth="1" />
                      <path d="M 0 -10 C 4 -5 3 -2 0 -2 C -3 -2 -4 -5 0 -10Z" fill="#FFD47C" />
                    </g>
                  ))}

                  <circle cx={current.goal.x} cy={current.goal.y} r="18" fill="#E6EEE7" stroke="#5E725F" strokeWidth="2.5" />
                  <text x={current.goal.x} y={current.goal.y + 5} textAnchor="middle" fontSize="14">✿</text>
                  <circle cx={current.start.x} cy={current.start.y} r="17" fill="#F5E0BA" stroke="#9A7145" strokeWidth="2" />
                  <circle cx={current.start.x} cy={current.start.y} r="7" fill="#FFF2CF" stroke="#C49347" strokeWidth="1.5" />

                  {phase === 'warning' && (
                    <g className="diya-gust" fill="none" stroke="#A5B9B0" strokeLinecap="round" strokeWidth="2">
                      <path d={`M ${diyaPos.x - 42} ${diyaPos.y - 17} q 16 -9 31 -2`} />
                      <path d={`M ${diyaPos.x - 47} ${diyaPos.y - 6} q 18 -7 33 0`} />
                      <path d={`M ${diyaPos.x - 38} ${diyaPos.y + 6} q 14 -5 26 1`} />
                    </g>
                  )}

                  {hasFailed && outReason === 'fast' && (
                    <g key={smokeKey} className="diya-smoke-puff" transform={`translate(${diyaPos.x}, ${diyaPos.y - 17})`}>
                      <circle cx="-5" cy="0" r="4" fill="#AEB8B1" />
                      <circle cx="1" cy="-4" r="5" fill="#C5CCC5" />
                      <circle cx="7" cy="0" r="4" fill="#AEB8B1" />
                    </g>
                  )}

                  {hasFailed && outReason === 'off' && (
                    <g className="diya-oil-spill" transform={`translate(${diyaPos.x}, ${diyaPos.y + 7})`}>
                      <path d="M -22 0 Q -13 -8 -4 -3 Q 5 -11 14 -3 Q 23 -1 19 5 Q 11 11 2 7 Q -8 13 -19 6 Z" fill="#E6B34D" stroke="#B9892C" strokeWidth="1.5" />
                      <circle cx="-17" cy="-7" r="3" fill="#E6B34D" />
                      <circle cx="22" cy="-5" r="2.5" fill="#E6B34D" />
                    </g>
                  )}

                  <g
                    transform={`translate(${diyaPos.x}, ${diyaPos.y})`}
                  >
                    <g className={phase === 'warning' ? 'diya-warning-shake' : ''}>
                      {phase !== 'failed' && phase !== 'pause' && (
                        <circle r="24" fill="#F6C873" opacity={0.24 + speedRatio * 0.12} />
                      )}
                      {phase !== 'failed' && phase !== 'pause' && (
                        <g transform={`rotate(${flameTilt} 0 -3)`}>
                          <g
                            className="diya-flame"
                            style={{ animationDuration: flameDuration }}
                          >
                            <path
                              d="M0 -19 C5 -11 7 -5 0 -2 C-7 -5 -5 -12 0 -19Z"
                              fill={phase === 'warning' || speedRatio > 0.75 ? '#D96B43' : '#F2A93B'}
                            />
                            <path d="M0 -14 C2.5 -9 3 -5 0 -4 C-3 -5 -2.5 -9 0 -14Z" fill="#FFF3C4" />
                          </g>
                        </g>
                      )}
                      <ellipse cx="0" cy="4" rx="14" ry="7" fill="#87502F" />
                      <ellipse cx="0" cy="2" rx="12" ry="4" fill="#B56E45" />
                      <ellipse cx="0" cy="1" rx="7" ry="2" fill="#D9A36B" />
                    </g>
                  </g>
                </svg>
              </div>

              {phase === 'roundDone' && (
                <div className="mt-3 flex flex-col items-center gap-2 text-center">
                  <p className="text-sm font-semibold text-[#5E725F]">{t('diya.levelClear')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = levelIdx + 1
                      const nextStart = levels[nextIndex].start
                      setLevelIdx(nextIndex)
                      targetPosRef.current = nextStart
                      lampPosRef.current = nextStart
                      setDiyaPos(nextStart)
                      setSpeedRatio(0)
                      pointerMovedRef.current = false
                      tapArmedRef.current = false
                      completedLevelRef.current = null
                      setPhase('ready')
                    }}
                    className="np-btn np-btn-primary px-6 py-2.5"
                  >
                    {t('common.next')}
                  </button>
                </div>
              )}

              {phase === 'failed' && (
                <div className="mt-3 rounded-2xl border border-[#E8D6B2] bg-[#FFF9ED] p-3 text-center sm:p-4">
                  <h2 className="text-lg font-bold text-[#7B4C18]">
                    {t(outReason === 'fast' ? 'diya.tooFast' : 'diya.spilled')}
                  </h2>
                  <p className="mt-1 text-xs text-[#56585D]">
                    {saveState === 'saving'
                      ? t('common.savingResult')
                      : saveState === 'saved'
                        ? t('common.resultSaved')
                        : saveState === 'error'
                          ? t('common.couldNotSave')
                          : ''}
                  </p>
                  <ProgressGraph gameId="steady-diya" refreshKey={sessionId} />
                  <ReflectionQuestion sessionId={sessionId} />
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      disabled={saveState === 'saving'}
                      onClick={() => restartAttempt(false)}
                      className="np-btn np-btn-primary px-5 py-2 disabled:opacity-60"
                    >
                      {t('common.tryAgain')}
                    </button>
                    <button
                      type="button"
                      disabled={saveState === 'saving'}
                      onClick={() => restartAttempt(true)}
                      className="np-btn px-5 py-2 disabled:opacity-60"
                    >
                      {t('diya.newPath')}
                    </button>
                  </div>
                </div>
              )}

              {phase === 'finish' && (
                <ResultCard
                  gameId="steady-diya"
                  score={finalAccuracy}
                  level={levels.length}
                  durationSec={resultDuration}
                  pauses={pauses}
                  sessionId={sessionId}
                  saveStatus={saveState}
                  onPlayAgain={() => restartAttempt(false)}
                />
              )}
            </>
          )}
        </section>
    </GameShell>
  )
}

export default SteadyDiya
