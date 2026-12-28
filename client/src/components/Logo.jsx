function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Two sage ripple rings */}
      <circle
        cx="32"
        cy="34"
        r="24"
        fill="none"
        stroke="#5E725F"
        strokeWidth="2.5"
        strokeOpacity="0.45"
      />
      <circle
        cx="32"
        cy="34"
        r="16"
        fill="none"
        stroke="#5E725F"
        strokeWidth="2.5"
        strokeOpacity="0.85"
      />
      {/* Solid plum center dot */}
      <circle cx="32" cy="34" r="8" fill="#6F5B7E" />
      {/* One soft peach leaf perched at top-right */}
      <path
        d="M36 22 C37 12, 46 8, 52 9 C51 17, 45 23, 36 22 Z"
        fill="#F2D8C9"
        stroke="#5E725F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default Logo
