import { useLocation } from 'react-router-dom'

// Warm, colourful storybook scenery kept strictly at outer edges.
// Hidden during games so boards and text are never covered.

export const AREA_COLORS = {
  focus: '#2A9D8F',
  patience: '#E76F51',
  memory: '#9B5DA5',
  breathing: '#2A9D8F',
  points: '#F6A623',
}

function CornerShape({ variant, color }) {
  if (variant === 'focus') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.4" opacity="0.55">
        <circle cx="44" cy="18" r="10" />
        <circle cx="44" cy="18" r="17" opacity="0.5" />
      </g>
    )
  }
  if (variant === 'patience') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity="0.55">
        <path d="M24 16 q8 -6 16 0 t16 0" />
        <path d="M22 26 q8 -5 16 0 t16 0" opacity="0.55" />
      </g>
    )
  }
  if (variant === 'memory') {
    return (
      <g opacity="0.6">
        <path d="M36 26 c5 6 13 6 18 0 c-6 2 -12 2 -18 0 Z" fill={color} />
        <path d="M45 14 c2.5 3.5 3 6.5 0 9 c-3 -2.5 -2.5 -5.5 0 -9 Z" fill="#F6A623" />
      </g>
    )
  }
  return <circle cx="46" cy="18" r="6" fill={color} opacity="0.5" />
}

export function CornerAccent({ variant, className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute right-2 top-2 h-11 w-11 select-none ${className}`}
    >
      <CornerShape variant={variant} color={AREA_COLORS[variant] || AREA_COLORS.focus} />
    </svg>
  )
}

export function AreaBand({ variant, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 rounded-t-[16px] ${className}`}
      style={{ backgroundColor: AREA_COLORS[variant] || AREA_COLORS.focus }}
    />
  )
}

/* Storybook sky scenery: sun, drifting clouds, birds, swaying leaves,
   layered green hills (#9CCB86, #6FAE7A), and a small glowing diya. */
export function FloatingShapes() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/games/')) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Warm sun tucked into upper-right edge */}
      <svg viewBox="0 0 120 120" className="absolute -right-4 top-12 h-28 w-28 sm:right-4 sm:top-16 sm:h-32 sm:w-32">
        <circle cx="60" cy="60" r="42" fill="#FFE7A8" opacity="0.7" />
        <circle cx="60" cy="60" r="28" fill="#F6A623" stroke="#7A5C48" strokeWidth="2" strokeOpacity="0.45" />
      </svg>

      {/* Drifting fluffy clouds */}
      <svg viewBox="0 0 130 48" className="tc-cloud-1 absolute left-[2%] top-[14%] h-10 w-28 sm:h-12 sm:w-32">
        <rect x="10" y="20" width="104" height="20" rx="10" fill="#FFFDF8" />
        <circle cx="44" cy="20" r="14" fill="#FFFDF8" />
        <circle cx="72" cy="15" r="16" fill="#FFFDF8" />
      </svg>
      <svg viewBox="0 0 120 44" className="tc-cloud-2 absolute right-[12%] top-[22%] hidden h-10 w-28 sm:block">
        <rect x="12" y="18" width="94" height="18" rx="9" fill="#FFFDF8" />
        <circle cx="46" cy="18" r="12" fill="#FFFDF8" />
        <circle cx="70" cy="14" r="14" fill="#FFFDF8" />
      </svg>

      {/* Small gliding birds */}
      <svg viewBox="0 0 72 28" className="tc-cloud-1 absolute left-[22%] top-[13%] h-6 w-14 opacity-70">
        <path d="M6 15 q7 -8 14 -1 q6 -7 13 0" fill="none" stroke="#3A2E2A" strokeWidth="2" strokeLinecap="round" />
        <path d="M40 20 q5 -5 10 -1 q5 -5 10 0" fill="none" stroke="#3A2E2A" strokeWidth="1.7" strokeLinecap="round" />
      </svg>

      {/* Gently falling leaves along outer edges */}
      <svg viewBox="0 0 24 24" className="tc-leaf-1 absolute left-[4%] top-[8%] h-5 w-5 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#6FAE7A" />
      </svg>
      <svg viewBox="0 0 24 24" className="tc-leaf-2 absolute right-[6%] top-[10%] h-5 w-5 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#E76F51" />
      </svg>

      {/* Layered green hills (#9CCB86, #6FAE7A) along the bottom edge */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-20 w-full sm:h-24"
      >
        <path d="M0 54 Q260 12 560 48 T1120 38 T1440 52 L1440 120 L0 120 Z" fill="#9CCB86" />
        <path d="M0 76 Q320 36 660 72 T1240 60 T1440 74 L1440 120 L0 120 Z" fill="#6FAE7A" />

        {/* Swaying leafy sprig left */}
        <g transform="translate(36 72)" className="np-sway">
          <path d="M0 16 C-14 -10, -8 -30, 8 -38 C16 -14, 12 6, 0 16 Z" fill="#4E8557" />
        </g>

        {/* Swaying glowing diya right */}
        <g transform="translate(1340 74)">
          <g className="tc-diya-sway">
            <path d="M-20 0 Q0 18 20 0 Z" fill="#C9734B" />
            <ellipse cx="0" cy="0" rx="20" ry="4" fill="#E89D76" />
            <path d="M0 -24 Q8 -10 0 -2 Q-8 -10 0 -24 Z" fill="#F6A623" />
            <path d="M0 -14 Q4 -7 0 -3 Q-4 -7 0 -14 Z" fill="#FFF7DA" />
          </g>
        </g>
      </svg>
    </div>
  )
}
