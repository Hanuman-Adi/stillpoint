// Stepped pixel sparkle shown next to win messages.
// Decorative only; respects prefers-reduced-motion via the .px-sparkle CSS.

function PixelSparkle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 12 12"
      role="presentation"
      aria-hidden="true"
      className={`px-sparkle inline-block h-6 w-6 shrink-0 align-middle ${className}`}
    >
      <rect x="5" y="0" width="2" height="2" fill="#FFB84D" />
      <rect x="5" y="2" width="2" height="2" fill="#FFD070" />
      <rect x="0" y="5" width="2" height="2" fill="#FFB84D" />
      <rect x="2" y="5" width="2" height="2" fill="#FFD070" />
      <rect x="8" y="5" width="2" height="2" fill="#FFD070" />
      <rect x="10" y="5" width="2" height="2" fill="#FFB84D" />
      <rect x="5" y="8" width="2" height="2" fill="#FFD070" />
      <rect x="5" y="10" width="2" height="2" fill="#FFB84D" />
      <rect x="5" y="5" width="2" height="2" fill="#FFF3D6" />
    </svg>
  )
}

export default PixelSparkle
