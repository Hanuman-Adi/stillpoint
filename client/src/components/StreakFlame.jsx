import { useId } from 'react'

// Pixel-art diya: every part is a small square, and all motion moves in
// visible steps so the pixel feel is preserved. Purely decorative.

const DIYA_CSS = `
@keyframes tc-diya-flicker {
  0% { transform: translateY(0); }
  100% { transform: translateY(-4px); }
}
@keyframes tc-diya-glow {
  0% { opacity: 0.45; }
  100% { opacity: 0.8; }
}
@keyframes tc-diya-light {
  0% { transform: translateY(6px); opacity: 0; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes tc-diya-ember-pulse {
  0% { opacity: 0.35; }
  100% { opacity: 0.9; }
}
@keyframes tc-diya-rise {
  0% { transform: translateY(0); opacity: 0; }
  20% { opacity: 0.9; }
  100% { transform: translateY(-20px); opacity: 0; }
}
.tc-diya-lit .tc-diya-glow {
  animation: tc-diya-glow 2.4s steps(2, jump-none) infinite alternate;
}
.tc-diya-lit .tc-diya-flame {
  animation: tc-diya-light 600ms steps(3, jump-none) both;
}
.tc-diya-lit .tc-diya-flame-stack {
  animation: tc-diya-flicker 900ms steps(2, jump-none) infinite alternate;
}
.tc-diya-lit .tc-diya-spark {
  animation: tc-diya-rise 2.2s steps(5, jump-none) infinite;
}
.tc-diya-unlit .tc-diya-ember {
  animation: tc-diya-ember-pulse 1.8s steps(2, jump-none) infinite alternate;
}
@media (prefers-reduced-motion: reduce) {
  .tc-diya-lit .tc-diya-glow,
  .tc-diya-lit .tc-diya-flame,
  .tc-diya-lit .tc-diya-flame-stack,
  .tc-diya-lit .tc-diya-spark,
  .tc-diya-unlit .tc-diya-ember {
    animation: none;
  }
}
`

const SPARKS = [
  { x: 36, y: 44, delay: 0, duration: 2.2 },
  { x: 64, y: 38, delay: 0.6, duration: 2.5 },
  { x: 52, y: 26, delay: 1.2, duration: 2.0 },
  { x: 30, y: 56, delay: 0.3, duration: 2.7 },
  { x: 70, y: 52, delay: 0.9, duration: 2.3 },
  { x: 58, y: 18, delay: 1.5, duration: 2.6 },
]

function StreakFlame({ lit = false, streak = 0 }) {
  const rawId = useId()
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const glowId = `tc-diya-glow-${id}`
  const sparkCount = streak >= 7 ? SPARKS.length : 3
  const glowSize = streak >= 3 ? 52 : 40

  return (
    <div
      className={`shrink-0 ${lit ? 'tc-diya-lit' : 'tc-diya-unlit'}`}
      aria-hidden="true"
    >
      <style>{DIYA_CSS}</style>
      <svg
        viewBox="0 0 96 112"
        className="h-auto w-[88px]"
        role="presentation"
        shapeRendering="crispEdges"
      >
        <defs>
          <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFB84D" />
            <stop offset="100%" stopColor="#F4F7FD" />
          </linearGradient>
        </defs>

        {/* stepped pixel glow: concentric squares */}
        {lit && (
          <g className="tc-diya-glow">
            <rect
              x={48 - glowSize / 2}
              y={52 - glowSize / 2}
              width={glowSize}
              height={glowSize}
              fill="#FFB84D"
              opacity="0.12"
            />
            <rect
              x={48 - glowSize / 3}
              y={52 - glowSize / 3}
              width={(glowSize * 2) / 3}
              height={(glowSize * 2) / 3}
              fill="#FFB84D"
              opacity="0.16"
            />
            <rect x="36" y="40" width="24" height="24" fill="#FFB84D" opacity="0.2" />
          </g>
        )}

        {/* diya bowl: rows of squares */}
        <rect x="28" y="96" width="40" height="4" fill="#6b210d" />
        <rect x="24" y="100" width="48" height="4" fill="#4a160a" />
        <rect x="20" y="84" width="56" height="4" fill="#c2410c" />
        <rect x="18" y="88" width="60" height="8" fill="#9a3412" />
        <rect x="22" y="90" width="8" height="4" fill="#fb923c" opacity="0.6" />
        <rect x="66" y="90" width="8" height="4" fill="#fb923c" opacity="0.4" />
        <rect x="16" y="92" width="64" height="4" fill="#6b210d" />
        <rect x="24" y="82" width="48" height="2" fill="#5b1f0e" />

        {/* wick */}
        <rect x="46" y="78" width="4" height="6" fill="#3f160a" />

        {lit && (
          <g className="tc-diya-flame">
            <g className="tc-diya-flame-stack">
              {/* outer flame */}
              <rect x="40" y="56" width="16" height="4" fill="#f97316" />
              <rect x="38" y="60" width="20" height="4" fill="#f97316" />
              <rect x="38" y="64" width="20" height="8" fill="#f97316" />
              <rect x="40" y="72" width="16" height="4" fill="#f97316" />
              <rect x="42" y="76" width="12" height="2" fill="#ea580c" />
              {/* mid flame */}
              <rect x="44" y="62" width="8" height="4" fill="#fbbf24" />
              <rect x="42" y="66" width="12" height="8" fill="#fbbf24" />
              <rect x="44" y="74" width="8" height="2" fill="#fbbf24" />
              {/* core */}
              <rect x="45" y="70" width="6" height="4" fill="#fef3c7" />
            </g>
          </g>
        )}

        {!lit && (
          <g className="tc-diya-ember">
            <rect x="44" y="72" width="8" height="8" fill="#f97316" opacity="0.25" />
            <rect x="46" y="74" width="4" height="4" fill="#fb923c" />
          </g>
        )}

        {/* stepped sparks */}
        {lit &&
          SPARKS.slice(0, sparkCount).map((spark, index) => (
            <rect
              key={index}
              className="tc-diya-spark"
              x={spark.x}
              y={spark.y}
              width="4"
              height="4"
              fill="#FFB84D"
              style={{ animationDelay: `${spark.delay}s`, animationDuration: `${spark.duration}s` }}
            />
          ))}
      </svg>
    </div>
  )
}

export default StreakFlame
