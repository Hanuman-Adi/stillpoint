// Cute offline SVG animals that hop, peek, flutter, and waddle around the auth card.

export default function PlayfulAnimals() {
  return (
    <div aria-hidden="true" className="pointer-events-none select-none">
      {/* Peeking cat on top-right edge of the card */}
      <svg
        viewBox="0 0 84 64"
        className="tc-animal-peek absolute -top-11 right-4 z-0 h-14 w-16 sm:right-6"
      >
        <path d="M62 46 Q78 36 74 22" fill="none" stroke="#6F5B7E" strokeWidth="6" strokeLinecap="round" className="tc-tail-wag" />
        <polygon points="20,24 25,6 35,20" fill="#6F5B7E" />
        <polygon points="48,20 58,6 63,24" fill="#6F5B7E" />
        <polygon points="23,22 26,11 32,20" fill="#F2D8C9" />
        <polygon points="51,20 57,11 60,22" fill="#F2D8C9" />
        <ellipse cx="42" cy="36" rx="22" ry="18" fill="#6F5B7E" />
        <circle cx="34" cy="34" r="2.6" fill="#FFFFFF" />
        <circle cx="50" cy="34" r="2.6" fill="#FFFFFF" />
        <circle cx="34" cy="34" r="1.2" fill="#2F3033" />
        <circle cx="50" cy="34" r="1.2" fill="#2F3033" />
        <polygon points="39,39 45,39 42,43" fill="#F2D8C9" />
        <ellipse cx="29" cy="48" rx="6" ry="4" fill="#FFFFFF" stroke="#6F5B7E" strokeWidth="1.5" />
        <ellipse cx="55" cy="48" rx="6" ry="4" fill="#FFFFFF" stroke="#6F5B7E" strokeWidth="1.5" />
      </svg>

      {/* Fluttering butterfly top-left */}
      <svg
        viewBox="0 0 64 56"
        className="tc-animal-flutter absolute -left-3 -top-8 z-20 h-11 w-12 sm:-left-12 sm:top-6 sm:h-12 sm:w-14"
      >
        <g className="tc-wing-flap">
          <ellipse cx="20" cy="22" rx="14" ry="12" fill="#F2D8C9" stroke="#6F5B7E" strokeWidth="1.5" />
          <ellipse cx="44" cy="22" rx="14" ry="12" fill="#F2D8C9" stroke="#6F5B7E" strokeWidth="1.5" />
          <ellipse cx="22" cy="36" rx="9" ry="8" fill="#EEE8F2" stroke="#6F5B7E" strokeWidth="1.5" />
          <ellipse cx="42" cy="36" rx="9" ry="8" fill="#EEE8F2" stroke="#6F5B7E" strokeWidth="1.5" />
        </g>
        <rect x="30" y="16" width="4" height="26" rx="2" fill="#5C4A6A" />
        <path d="M31 16 Q26 8 22 10" fill="none" stroke="#5C4A6A" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M33 16 Q38 8 42 10" fill="none" stroke="#5C4A6A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Hopping bunny beside the card (left on desktop, bottom-left on mobile) */}
      <svg
        viewBox="0 0 72 72"
        className="tc-animal-hop absolute -bottom-11 left-2 z-20 h-14 w-14 sm:-left-16 sm:bottom-8 sm:h-16 sm:w-16"
      >
        <ellipse cx="27" cy="18" rx="6" ry="14" fill="#FFFFFF" stroke="#5E725F" strokeWidth="2" />
        <ellipse cx="45" cy="18" rx="6" ry="14" fill="#FFFFFF" stroke="#5E725F" strokeWidth="2" />
        <ellipse cx="27" cy="19" rx="2.8" ry="8" fill="#F2D8C9" />
        <ellipse cx="45" cy="19" rx="2.8" ry="8" fill="#F2D8C9" />
        <ellipse cx="36" cy="50" rx="18" ry="15" fill="#FFFFFF" stroke="#5E725F" strokeWidth="2" />
        <circle cx="54" cy="54" r="5" fill="#FFFFFF" stroke="#5E725F" strokeWidth="1.8" />
        <circle cx="36" cy="36" r="14" fill="#FFFFFF" stroke="#5E725F" strokeWidth="2" />
        <circle cx="31" cy="34" r="2.2" fill="#2F3033" />
        <circle cx="41" cy="34" r="2.2" fill="#2F3033" />
        <ellipse cx="27" cy="38" rx="2.8" ry="1.8" fill="#F2D8C9" />
        <ellipse cx="45" cy="38" rx="2.8" ry="1.8" fill="#F2D8C9" />
        <circle cx="36" cy="38" r="1.8" fill="#6F5B7E" />
      </svg>

      {/* Waddling little bird beside the card (right on desktop, bottom-right on mobile) */}
      <svg
        viewBox="0 0 68 60"
        className="tc-animal-waddle absolute -bottom-10 right-3 z-20 h-12 w-14 sm:-right-16 sm:bottom-10 sm:h-14 sm:w-16"
      >
        <ellipse cx="34" cy="34" rx="18" ry="15" fill="#E6EEE7" stroke="#5E725F" strokeWidth="2" />
        <ellipse cx="38" cy="36" rx="9" ry="7" fill="#5E725F" opacity="0.85" />
        <polygon points="16,30 6,34 16,38" fill="#E39D6B" />
        <circle cx="26" cy="29" r="2.6" fill="#2F3033" />
        <circle cx="25.2" cy="28.2" r="0.9" fill="#FFFFFF" />
        <line x1="29" y1="49" x2="27" y2="56" stroke="#E39D6B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="38" y1="49" x2="40" y2="56" stroke="#E39D6B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  )
}
