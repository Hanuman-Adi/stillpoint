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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#F7F5EF] via-[#F4F0F7] to-[#EFF5F0]"
    >
      {/* Soft drifting pastel colour glows */}
      <div className="tc-blob-a absolute -left-24 -top-20 h-80 w-80 rounded-full bg-[#E3D8EE]/55 blur-3xl sm:h-[26rem] sm:w-[26rem]" />
      <div className="tc-blob-b absolute -right-24 top-[22%] h-72 w-72 rounded-full bg-[#F5DAC8]/55 blur-3xl sm:h-[24rem] sm:w-[24rem]" />
      <div className="tc-blob-a absolute bottom-[-6rem] left-[28%] h-72 w-72 rounded-full bg-[#D7E6D9]/55 blur-3xl sm:h-[22rem] sm:w-[22rem]" />

      {/* Two slow drifting leaves at outer edges */}
      <svg viewBox="0 0 24 24" className="tc-leaf-1 absolute left-[3%] top-[12%] h-5 w-5 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#5E725F" />
      </svg>
      <svg viewBox="0 0 24 24" className="tc-leaf-2 absolute right-[4%] top-[14%] h-4 w-4 opacity-0">
        <path d="M12 2 C18 7, 19 15, 12 22 C5 15, 6 7, 12 2 Z" fill="#6F5B7E" />
      </svg>

      {/* Soft ripples tucked quietly into bottom corners */}
      <svg viewBox="0 0 180 110" className="absolute bottom-0 left-0 h-24 w-40">
        <g transform="translate(48 80)">
          <circle className="tc-ripple" r="42" fill="none" stroke="#5E725F" strokeWidth="1.2" />
          <circle className="tc-ripple" r="24" fill="none" stroke="#6F5B7E" strokeWidth="1" />
        </g>
      </svg>
      <svg viewBox="0 0 180 110" className="absolute bottom-0 right-0 h-24 w-40">
        <g transform="translate(132 80)">
          <circle className="tc-ripple" r="42" fill="none" stroke="#6F5B7E" strokeWidth="1.2" />
          <circle className="tc-ripple" r="24" fill="none" stroke="#5E725F" strokeWidth="1" />
        </g>
      </svg>
    </div>
  )
}
