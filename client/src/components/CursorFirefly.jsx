import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

/* Soft plum/peach cursor glow that smoothly follows the mouse.
   pointer-events: none; normal cursor kept.
   Off on touch devices, during games, and with reduced motion. */
function CursorFirefly() {
  const { pathname } = useLocation()
  const dotRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const isGame = pathname.startsWith('/games/') || pathname === '/share'

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    function update() {
      setEnabled(pointerQuery.matches && !motionQuery.matches && !isGame)
    }

    update()
    pointerQuery.addEventListener?.('change', update)
    motionQuery.addEventListener?.('change', update)
    return () => {
      pointerQuery.removeEventListener?.('change', update)
      motionQuery.removeEventListener?.('change', update)
    }
  }, [isGame])

  useEffect(() => {
    if (!enabled) return
    const el = dotRef.current
    if (!el) return

    let targetX = -100
    let targetY = -100
    let x = -100
    let y = -100
    let visible = false
    let rafId = 0

    function onMove(event) {
      targetX = event.clientX
      targetY = event.clientY
      if (!visible) {
        visible = true
        x = targetX
        y = targetY
        el.style.opacity = '1'
      }
    }

    function onLeave() {
      visible = false
      el.style.opacity = '0'
    }

    function tick() {
      x += (targetX - x) * 0.12
      y += (targetY - y) * 0.12
      el.style.transform = `translate3d(${x - 8}px, ${y - 8}px, 0)`
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.cancelAnimationFrame(rafId)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <span
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 h-4 w-4 rounded-full border-2 border-[#FFFFFF] bg-[#F2D8C9] opacity-0 transition-opacity duration-200"
      style={{
        boxShadow: '0 0 0 4px rgba(111, 91, 126, 0.22)',
        willChange: 'transform, opacity',
      }}
    />
  )
}

export default CursorFirefly
