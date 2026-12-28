// Small, faint SVG area accents: one colour + one pattern per area.
// Decorative only — always aria-hidden and never placed behind text.

export const AREA_COLORS = {
  focus: '#2F6FED',
  patience: '#D9574A',
  memory: '#1F8A64',
  breathing: '#13868A',
  points: '#F2A922',
}

/* One tiny original pattern per area, tucked into a card corner. */
function CornerShape({ variant, color }) {
  if (variant === 'focus') {
    return (
      <>
        <circle cx="60" cy="4" r="14" fill="none" stroke={color} strokeWidth="3" />
        <circle cx="60" cy="4" r="24" fill="none" stroke={color} strokeWidth="3" opacity="0.6" />
        <circle cx="60" cy="4" r="34" fill="none" stroke={color} strokeWidth="3" opacity="0.3" />
      </>
    )
  }
  if (variant === 'patience') {
    return (
      <g fill="none" stroke={color} strokeWidth="3" strokeLinecap="round">
        <path d="M34 10 q8 -7 16 0 t16 0 t16 0" />
        <path d="M30 22 q8 -7 16 0 t16 0 t16 0" opacity="0.6" />
        <path d="M26 34 q8 -7 16 0 t16 0 t16 0" opacity="0.3" />
      </g>
    )
  }
  if (variant === 'memory') {
    return (
      <>
        {/* two tiny diyas */}
        <g>
          <path d="M40 22 q6 8 14 8 q8 0 14 -8 q-14 6 -28 0 Z" fill={color} opacity="0.55" />
          <rect x="52" y="12" width="4" height="9" rx="2" fill={color} />
        </g>
        <g opacity="0.35">
          <path d="M8 34 q5 7 12 7 q7 0 12 -7 q-12 5 -24 0 Z" fill={color} />
          <rect x="18" y="26" width="3" height="7" rx="1.5" fill={color} />
        </g>
        {/* dots */}
        <circle cx="24" cy="10" r="2.5" fill={color} />
        <circle cx="10" cy="16" r="2" fill={color} opacity="0.6" />
        <circle cx="58" cy="44" r="2" fill={color} opacity="0.5" />
      </>
    )
  }
  if (variant === 'breathing') {
    return (
      <g fill={color}>
        {[0, 45, 90, 135, 180].map((angle, index) => (
          <ellipse
            key={angle}
            cx="60"
            cy="18"
            rx="7"
            ry="15"
            opacity={0.22 + (index % 2) * 0.12}
            transform={`rotate(${angle} 60 18)`}
          />
        ))}
        <circle cx="60" cy="18" r="4" opacity="0.45" />
      </g>
    )
  }
  return (
    // points: sparks
    <g fill={color}>
      <path d="M46 8 l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3 Z" opacity="0.6" />
      <path d="M24 26 l2.5 5 l5 2.5 l-5 2.5 l-2.5 5 l-2.5 -5 l-5 -2.5 l5 -2.5 Z" opacity="0.4" />
      <circle cx="14" cy="10" r="2.5" opacity="0.5" />
      <circle cx="40" cy="40" r="2" opacity="0.35" />
    </g>
  )
}

export function CornerAccent({ variant, className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute right-2 top-2 h-14 w-14 select-none opacity-25 ${className}`}
    >
      <CornerShape variant={variant} color={AREA_COLORS[variant] || AREA_COLORS.focus} />
    </svg>
  )
}

/* A thin coloured band across the very top of a card. */
export function AreaBand({ variant, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-6 top-0 h-1 rounded-b-full ${className}`}
      style={{ backgroundColor: AREA_COLORS[variant] || AREA_COLORS.focus, opacity: 0.7 }}
    />
  )
}

/* Very faint drifting shapes in the page background. Rendered only on
   calm pages — never during a game. Transform/opacity only. */
const FLOATERS = [
  { variant: 'focus', left: '4%', top: '14%', size: 120, duration: '19s', delay: '0s' },
  { variant: 'patience', left: '82%', top: '8%', size: 140, duration: '23s', delay: '2s' },
  { variant: 'memory', left: '10%', top: '72%', size: 110, duration: '21s', delay: '5s' },
  { variant: 'breathing', left: '88%', top: '62%', size: 130, duration: '25s', delay: '1s' },
  { variant: 'points', left: '48%', top: '86%', size: 90, duration: '17s', delay: '7s' },
]

export function FloatingShapes() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      {FLOATERS.map((shape, index) => (
        <svg
          key={index}
          viewBox="0 0 64 64"
          className="np-float absolute select-none"
          style={{
            left: shape.left,
            top: shape.top,
            width: shape.size,
            height: shape.size,
            animationDuration: shape.duration,
            animationDelay: shape.delay,
            opacity: 0.09,
          }}
        >
          <CornerShape variant={shape.variant} color={AREA_COLORS[shape.variant]} />
        </svg>
      ))}
    </div>
  )
}
