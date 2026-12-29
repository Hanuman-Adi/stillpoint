import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

const CONFETTI_COLORS = ['#5432E7', '#C90F5E', '#D95300', '#007A4D', '#0D45DB', '#F2B01E']
const MAX_BURSTS = 5

function createConfetti(x, y) {
  return Array.from({ length: 12 }, (_, index) => {
    const angle = ((index * 30 + Math.random() * 12) * Math.PI) / 180
    const size = 6 + Math.random() * 4
    const shapes = ['dot', 'star', 'strip']

    return {
      id: index,
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      style: {
        left: `${x}px`,
        top: `${y}px`,
        '--particle-size': `${size}px`,
        '--particle-color': CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        '--burst-x': `${Math.cos(angle) * 50}px`,
        '--burst-y': `${Math.sin(angle) * 50}px`,
        '--fall-y': `${7 + Math.random() * 12}px`,
        '--spin': `${Math.round(Math.random() * 240 - 120)}deg`,
      },
    }
  })
}

function CursorFirefly() {
  const { pathname } = useLocation()
  const leafRef = useRef(null)
  const burstIdsRef = useRef([])
  const timersRef = useRef(new Map())
  const nextIdRef = useRef(0)
  const [mouseEnabled, setMouseEnabled] = useState(false)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [bursts, setBursts] = useState([])
  const isGame = pathname.startsWith('/games/')

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    function update() {
      setMotionAllowed(!motionQuery.matches)
      setMouseEnabled(pointerQuery.matches && !motionQuery.matches)
    }

    update()
    pointerQuery.addEventListener?.('change', update)
    motionQuery.addEventListener?.('change', update)
    return () => {
      pointerQuery.removeEventListener?.('change', update)
      motionQuery.removeEventListener?.('change', update)
    }
  }, [])

  useEffect(() => {
    if (!mouseEnabled || isGame) return
    const leaf = leafRef.current
    if (!leaf) return

    let targetX = -100
    let targetY = -100
    let x = targetX
    let y = targetY
    let angle = 0
    let targetAngle = 0
    let previousPointerX = null
    let previousPointerY = null
    let visible = false
    let rafId = 0
    let stillTimer = 0

    function onMove(event) {
      if (event.pointerType !== 'mouse') return
      if (previousPointerX !== null && previousPointerY !== null) {
        const deltaX = event.clientX - previousPointerX
        const deltaY = event.clientY - previousPointerY
        if (deltaX !== 0 || deltaY !== 0) {
          targetAngle = Math.atan2(deltaY, deltaX) * (180 / Math.PI)
        }
      }
      previousPointerX = event.clientX
      previousPointerY = event.clientY
      targetX = event.clientX
      targetY = event.clientY
      leaf.classList.remove('cursor-leaf-follower--still')
      window.clearTimeout(stillTimer)
      stillTimer = window.setTimeout(() => {
        leaf.classList.add('cursor-leaf-follower--still')
      }, 350)
      if (!visible) {
        visible = true
        x = targetX
        y = targetY
        angle = targetAngle
        leaf.style.opacity = '1'
      }
    }

    function onLeave() {
      visible = false
      previousPointerX = null
      previousPointerY = null
      window.clearTimeout(stillTimer)
      leaf.classList.remove('cursor-leaf-follower--still')
      leaf.style.opacity = '0'
    }

    function tick() {
      x += (targetX - x) * 0.2
      y += (targetY - y) * 0.2
      const angleDelta = ((targetAngle - angle + 540) % 360) - 180
      angle += angleDelta * 0.2
      leaf.style.transform = `translate3d(${x + 12}px, ${y + 14}px, 0) rotate(${angle}deg)`
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(stillTimer)
    }
  }, [isGame, mouseEnabled])

  useEffect(() => {
    if (!motionAllowed || isGame) {
      burstIdsRef.current = []
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current.clear()
      setBursts([])
      return
    }

    function onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return
      if (!['mouse', 'touch', 'pen'].includes(event.pointerType)) return

      if (burstIdsRef.current.length >= MAX_BURSTS) {
        const oldestId = burstIdsRef.current.shift()
        window.clearTimeout(timersRef.current.get(oldestId))
        timersRef.current.delete(oldestId)
        setBursts((current) => current.filter((burst) => burst.id !== oldestId))
      }

      const id = ++nextIdRef.current
      const burst = {
        id,
        x: event.clientX,
        y: event.clientY,
        particles: createConfetti(event.clientX, event.clientY),
      }
      burstIdsRef.current.push(id)
      setBursts((current) => [...current, burst])

      const timer = window.setTimeout(() => {
        burstIdsRef.current = burstIdsRef.current.filter((burstId) => burstId !== id)
        timersRef.current.delete(id)
        setBursts((current) => current.filter((item) => item.id !== id))
      }, 650)
      timersRef.current.set(id, timer)
    }

    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      burstIdsRef.current = []
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current.clear()
      setBursts([])
    }
  }, [isGame, motionAllowed])

  if (isGame) return null

  return (
    <div className="cursor-effects-layer" aria-hidden="true">
      {mouseEnabled && (
        <span ref={leafRef} className="cursor-leaf-follower">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M2 9C4.8 2.7 11.6 1.5 16 9C11.6 16.5 4.8 15.3 2 9Z"
              fill="#5E725F"
            />
            <path d="M3 9H15" stroke="#E6EEE7" strokeWidth="0.8" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {bursts.flatMap((burst) =>
        burst.particles.map((particle) => (
          <span
            key={`${burst.id}-${particle.id}`}
            className={`cursor-confetti cursor-confetti--${particle.shape}`}
            style={particle.style}
          />
        )),
      )}
    </div>
  )
}

export default CursorFirefly
