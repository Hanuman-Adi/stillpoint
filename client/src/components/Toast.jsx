import { useEffect } from 'react'

// Small fading status pill toast (bottom-center, non-blocking).

export default function Toast({ message, onDone, duration = 2200 }) {
  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => onDone?.(), duration)
    return () => clearTimeout(timer)
  }, [message, duration, onDone])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[80] -translate-x-1/2"
    >
      <span className="tc-toast inline-flex items-center gap-2 rounded-full border border-white/60 bg-[#2F3033]/90 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
        {message}
      </span>
    </div>
  )
}
