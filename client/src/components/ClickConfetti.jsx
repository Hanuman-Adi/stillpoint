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

function ClickConfetti() {
  const { pathname } = useLocation()
  const burstIdsRef = useRef([])
  const timersRef = useRef(new Map())
  const nextIdRef = useRef(0)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [bursts, setBursts] = useState([])
  const isGame = pathname.startsWith('/games/')

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    function update() {
      setMotionAllowed(!motionQuery.matches)
    }

    update()
    motionQuery.addEventListener?.('change', update)
    return () => motionQuery.removeEventListener?.('change', update)
  }, [])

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

export default ClickConfetti
