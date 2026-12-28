import { useLocation } from 'react-router-dom'

// Minimal, visibly moving background scenery in the cream/plum/sage palette.
// Kept strictly at outer edges, never behind text, hidden during games.

export const AREA_COLORS = {
  focus: '#5E725F',
  patience: '#6F5B7E',
  memory: '#5E725F',
  breathing: '#5E725F',
  points: '#6F5B7E',
}

function CornerShape({ variant, color }) {
  if (variant === 'focus') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.4">
        <circle cx="44" cy="20" r="10" />
        <circle cx="44" cy="20" r="18" />
      </g>
    )
  }
  if (variant === 'patience') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
        <path d="M24 18 q8 -6 16 0 t16 0" />
      </g>
    )
  }
  return <circle cx="46" cy="18" r="7" fill="#F2D8C9" />
}

export function CornerAccent({ variant, className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute right-2 top-2 h-11 w-11 select-none ${className}`}
    >
      <CornerShape variant={variant} color="#E6EEE7" />
    </svg>
  )
}

export function AreaBand({ variant, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-4 top-0 h-1 rounded-b-full ${className}`}
      style={{ backgroundColor: AREA_COLORS[variant] || '#6F5B7E' }}
    />
  )
}

/* Live moving background: drifting clouds, 3 falling leaves, 4 fireflies,
   one swaying diya, slow ripples, and ONE soft low sage hill along the bottom. */
export function FloatingShapes() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/games/')) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F7F5EF]">
      {/* Drifting clouds near upper edges */}
      <svg viewBox="0 0 120 44" className="tc-cloud-1 absolute left-[2%] top-[16%] h-10 w-28 sm:h-12 sm:w-32">
        <rect x="10" y="18" width="96" height="20" rx="10" fill="#EEE8F2" />
        <circle cx="42" cy="18" r="14" fill="#EEE8F2" />
        <circle cx="68" cy="14" r="16" fill="#EEE8F2" />
      </svg>
      <svg viewBox="0 0 120 44" className="tc-cloud-2 absolute right-[4%] top-[24%] hidden h-10 w-28 sm:block">
        <rect x="12" y="18" width="92" height="20" rx="10" fill="#E6EEE7" />
        <circle cx="46" cy="18" r="13" fill="#E6EEE7" />
        <circle cx="72" cy="16" r="14" fill="#E6EEE7" />
      </svg>

      {/* Three visibly falling leaves at the outer edges */}
      <svg viewBox="0 0 24 24" className="tc-leaf-1 absolute left-[4%] top-[10%] h-5 w-5 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#5E725F" />
      </svg>
      <svg viewBox="0 0 24 24" className="tc-leaf-2 absolute right-[6%] top-[12%] h-5 w-5 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#F2D8C9" />
      </svg>
      <svg viewBox="0 0 24 24" className="tc-leaf-3 absolute left-[11%] top-[6%] hidden h-4 w-4 opacity-0 md:block">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#6F5B7E" />
      </svg>

      {/* Four glowing fireflies moving smoothly near the edges */}
      <span className="tc-firefly-1 absolute bottom-[18%] left-[7%] h-3 w-3 rounded-full bg-[#F2D8C9] shadow-[0_0_8px_#F2D8C9]" />
      <span className="tc-firefly-2 absolute bottom-[26%] right-[8%] h-3 w-3 rounded-full bg-[#F2D8C9] shadow-[0_0_8px_#F2D8C9]" />
      <span className="tc-firefly-2 absolute bottom-[34%] left-[12%] hidden h-2.5 w-2.5 rounded-full bg-[#6F5B7E] md:block" />
      <span className="tc-firefly-1 absolute bottom-[16%] right-[14%] hidden h-2.5 w-2.5 rounded-full bg-[#5E725F] md:block" />

      {/* ONE soft, low sage hill along the very bottom edge (never overlaps content) */}
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-14 w-full sm:h-16"
      >
        <path
          d="M0 36 Q360 4 720 34 T1440 28 L1440 72 L0 72 Z"
          fill="#E6EEE7"
        />

        {/* Slow water ripples near lower right */}
        <g transform="translate(1220 46)">
          <ellipse className="tc-ripple" cx="0" cy="0" rx="44" ry="8" fill="none" stroke="#5E725F" strokeWidth="1.6" />
          <ellipse className="tc-ripple" cx="0" cy="0" rx="22" ry="4" fill="none" stroke="#6F5B7E" strokeWidth="1.4" />
        </g>

        {/* One gentle swaying diya on the lower left edge */}
        <g transform="translate(96 42)">
          <g className="tc-diya-sway">
            <path d="M-20 0 Q0 18 20 0 Z" fill="#6F5B7E" />
            <ellipse cx="0" cy="0" rx="20" ry="4" fill="#EEE8F2" />
            <path d="M0 -22 Q8 -9 0 -2 Q-8 -9 0 -22 Z" fill="#F2D8C9" />
          </g>
        </g>
      </svg>
    </div>
  )
}
