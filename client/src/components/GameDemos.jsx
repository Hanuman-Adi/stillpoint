// Small looping SVG demos for the "How to play" cards.
// Transform/opacity animations only; purely decorative (aria-hidden).

const DEMO_CSS = `
@keyframes np-demo-tap {
  0%, 15% { transform: translate(84px, 26px) scale(1); opacity: 0.9; }
  55%, 70% { transform: translate(0, 0) scale(1); opacity: 0.9; }
  100% { transform: translate(84px, 26px) scale(1); opacity: 0.9; }
}
@keyframes np-demo-pop {
  0%, 40% { transform: scale(1); opacity: 0.55; }
  55%, 75% { transform: scale(1.12); opacity: 1; }
  90%, 100% { transform: scale(1); opacity: 0.55; }
}
@keyframes np-demo-seq {
  0%, 100% { opacity: 0.25; transform: scale(1); }
  12%, 22% { opacity: 1; transform: scale(1.08); }
  34% { opacity: 0.25; transform: scale(1); }
}
@keyframes np-demo-travel {
  0% { transform: translate(6px, 30px); opacity: 0; }
  12% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate(78px, 8px); opacity: 0; }
}
.np-demo-tap { animation: np-demo-tap 3.6s ease-in-out infinite; }
.np-demo-pop { animation: np-demo-pop 3.6s ease-in-out infinite; }
.np-demo-seq-1 { animation: np-demo-seq 3.6s ease-in-out infinite; }
.np-demo-seq-2 { animation: np-demo-seq 3.6s ease-in-out 0.8s infinite; }
.np-demo-seq-3 { animation: np-demo-seq 3.6s ease-in-out 1.6s infinite; }
.np-demo-travel { animation: np-demo-travel 3.6s ease-in-out infinite; }
`

function DemoFrame({ children }) {
  return (
    <div
      aria-hidden="true"
      className="np-inset mx-auto mt-6 flex w-full max-w-[280px] items-center justify-center p-5"
    >
      <style>{DEMO_CSS}</style>
      <svg viewBox="0 0 96 60" className="h-auto w-full">
        {children}
      </svg>
    </div>
  )
}

/* Colour Focus: the word asks for the ink colour; a dot taps the blue tile. */
export function ColourFocusDemo() {
  return (
    <DemoFrame>
      <text x="48" y="14" textAnchor="middle" fontFamily="Mukta, sans-serif" fontWeight="700" fontSize="13" fill="#5A5C61">
        Tap the ink
      </text>
      <text x="48" y="32" textAnchor="middle" fontFamily="Mukta, sans-serif" fontWeight="800" fontSize="16" fill="#2563EB">
        RED
      </text>
      {[
        { x: 12, fill: '#EF4444' },
        { x: 36, fill: '#2563EB' },
        { x: 60, fill: '#22C55E' },
        { x: 84, fill: '#FACC15' },
      ].map((tile) => (
        <rect key={tile.x} x={tile.x - 9} y="42" width="18" height="14" rx="5" fill={tile.fill} />
      ))}
      <circle className="np-demo-tap" cx="6" cy="20" r="5" fill="#2F3033" opacity="0.75" />
    </DemoFrame>
  )
}

/* Calm Math: the right answer gently pops. */
export function CalmMathDemo() {
  return (
    <DemoFrame>
      <text x="48" y="20" textAnchor="middle" fontFamily="Mukta, sans-serif" fontWeight="800" fontSize="18" fill="#2F3033">
        2 + 3 = ?
      </text>
      {[
        { x: 14, label: '7' },
        { x: 36, label: '5' },
        { x: 58, label: '4' },
        { x: 80, label: '6' },
      ].map((option) => (
        <g key={option.x} className={option.label === '5' ? 'np-demo-pop' : ''}>
          <rect x={option.x - 9} y="34" width="18" height="18" rx="9" fill="#FFFFFF" stroke="#E2DDD2" />
          <text x={option.x} y="47" textAnchor="middle" fontFamily="Mukta, sans-serif" fontWeight="700" fontSize="11" fill="#2F3033">
            {option.label}
          </text>
        </g>
      ))}
    </DemoFrame>
  )
}

/* Mirror Path: a beam enters the grid, bounces off a mirror, and exits. */
export function PatternRecallDemo() {
  return (
    <DemoFrame>
      <rect x="26" y="8" width="44" height="44" rx="5" fill="#FFFFFF" stroke="#E2DDD2" strokeWidth="1.5" />
      <line x1="26" y1="22.6" x2="70" y2="22.6" stroke="#F7F5EF" strokeWidth="1" />
      <line x1="26" y1="37.3" x2="70" y2="37.3" stroke="#F7F5EF" strokeWidth="1" />
      <line x1="40.6" y1="8" x2="40.6" y2="52" stroke="#F7F5EF" strokeWidth="1" />
      <line x1="55.3" y1="8" x2="55.3" y2="52" stroke="#F7F5EF" strokeWidth="1" />
      <path d="M18 30 L48 30 L48 8" fill="none" stroke="#1F8A64" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" className="np-demo-pop" />
      <line x1="43" y1="35" x2="53" y2="25" stroke="#2F3033" strokeWidth="3" strokeLinecap="round" />
      <circle cx="15" cy="30" r="4" fill="#6F5B7E" />
      <circle cx="48" cy="5" r="4" fill="#1F8A64" className="np-demo-seq-2" />
    </DemoFrame>
  )
}

/* Tower Streams: troops travel along a drawn path between towers. */
export function TowerStreamsDemo() {
  return (
    <DemoFrame>
      <path d="M12 34 L84 20" stroke="#2F6FED" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
      <g>
        <rect x="4" y="28" width="14" height="14" rx="4" fill="#6F5B7E" />
        <rect x="78" y="14" width="14" height="14" rx="4" fill="#E2DDD2" stroke="#75777C" />
      </g>
      <circle className="np-demo-travel" cx="0" cy="0" r="4.5" fill="#6F5B7E" />
    </DemoFrame>
  )
}
