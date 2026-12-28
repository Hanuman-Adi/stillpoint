function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="29" fill="#FFFFFF" stroke="#2E7D5B" strokeWidth="2.4" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="none"
        stroke="#F4B23E"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />

      <path
        d="M32 11.5C36.2 17.6 42 22.8 42 30.8C42 37 37.8 41.5 32 41.5C26.2 41.5 22 37 22 30.8C22 22.8 27.8 17.6 32 11.5Z"
        fill="#F4B23E"
      />
      <path
        d="M32 20.5C34.6 24.6 37.2 27.8 37.2 32.1C37.2 35.8 34.9 38.8 32 38.8C29.1 38.8 26.8 35.8 26.8 32.1C26.8 27.8 29.4 24.6 32 20.5Z"
        fill="#FFE1A0"
      />
      <path
        d="M32 28.7C33.2 30.8 34.4 32.4 34.4 34.4C34.4 36.2 33.3 37.6 32 37.6C30.7 37.6 29.6 36.2 29.6 34.4C29.6 32.4 30.8 30.8 32 28.7Z"
        fill="#FFFBEB"
      />

      <path
        d="M32 46.5V40.5"
        stroke="#18392B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M17 42.5C20.2 49.2 25.8 52 32 52C38.2 52 43.8 49.2 47 42.5C42 45.3 37 46.7 32 46.7C27 46.7 22 45.3 17 42.5Z"
        fill="#2E7D5B"
      />
      <path
        d="M20.5 46.3C25.8 49.3 38.2 49.3 43.5 46.3"
        fill="none"
        stroke="#9FD3B6"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default Logo
