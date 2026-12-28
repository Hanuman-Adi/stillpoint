import { useLocation } from 'react-router-dom'

// Minimal, subtle edge motion: slow leaves and soft ripples only.
// No cartoon scenery, never behind text or during games.

export const AREA_COLORS = {
  focus: '#5E725F',
  patience: '#6F5B7E',
  memory: '#5E725F',
  flexibility: '#4D7C8A',
  breathing: '#5E725F',
  points: '#6F5B7E',
}

export function CornerAccent({ variant, className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute right-2 top-2 h-10 w-10 select-none ${className}`}
    >
      <circle
        cx="46"
        cy="18"
        r="10"
        fill="none"
        stroke={AREA_COLORS[variant] || '#5E725F'}
        strokeWidth="1.5"
        opacity="0.28"
      />
    </svg>
  )
}

export function AreaBand({ variant, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-[12px] ${className}`}
      style={{ backgroundColor: AREA_COLORS[variant] || '#6F5B7E', opacity: 0.7 }}
    />
  )
}

export function FloatingShapes() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/games/')) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(91, 50, 201, 0.16), transparent 48%), radial-gradient(ellipse at 100% 55%, rgba(169, 198, 165, 0.10), transparent 40%), radial-gradient(ellipse at 0% 85%, rgba(242, 197, 168, 0.10), transparent 42%), #FFFCF7',
      }}
    />
  )
}
