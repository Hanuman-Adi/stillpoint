// Pixel-art badge icons (earned / locked), drawn from small squares.
// Purely decorative: every badge keeps its translated label and hint.

function PixelBadge({ earned = false, className = '' }) {
  const color = earned ? '#FFB84D' : '#75777C'
  const edge = earned ? '#B9721B' : '#5A5C61'

  return (
    <svg
      viewBox="0 0 12 12"
      role="presentation"
      aria-hidden="true"
      className={`h-8 w-8 ${className}`}
    >
      {earned ? (
        <>
          {/* ribbon */}
          <rect x="2" y="8" width="2" height="3" fill={edge} />
          <rect x="8" y="8" width="2" height="3" fill={edge} />
          {/* medal */}
          <rect x="2" y="2" width="8" height="6" fill={color} />
          <rect x="3" y="3" width="2" height="2" fill="#FFFFFF" />
          <rect x="7" y="5" width="1" height="1" fill="#FFFFFF" />
          <rect x="1" y="1" width="10" height="1" fill={edge} />
        </>
      ) : (
        <>
          {/* lock */}
          <rect x="3" y="1" width="6" height="1" fill="none" />
          <rect x="3" y="0" width="1" height="1" fill={edge} />
          <rect x="8" y="0" width="1" height="1" fill={edge} />
          <rect x="3" y="1" width="1" height="2" fill={edge} />
          <rect x="8" y="1" width="1" height="2" fill={edge} />
          <rect x="2" y="3" width="8" height="7" fill={color} />
          <rect x="5" y="5" width="2" height="3" fill={edge} />
        </>
      )}
    </svg>
  )
}

export default PixelBadge
