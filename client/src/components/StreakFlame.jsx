import { useId } from 'react'

const DIYA_CSS = `
@keyframes tc-diya-sway-outer {
  0% { transform: rotate(-2.5deg) scale(1, 1); }
  35% { transform: rotate(1.5deg) scale(0.97, 1.05); }
  70% { transform: rotate(-1deg) scale(1.03, 0.97); }
  100% { transform: rotate(2deg) scale(0.98, 1.04); }
}
@keyframes tc-diya-sway-mid {
  0% { transform: rotate(2deg) scale(0.97, 1.03); }
  50% { transform: rotate(-2deg) scale(1.04, 0.96); }
  100% { transform: rotate(1deg) scale(0.98, 1.03); }
}
@keyframes tc-diya-flicker-core {
  0% { transform: rotate(-1.5deg) scale(0.94, 1.02); opacity: 0.9; }
  50% { transform: rotate(2deg) scale(1.06, 0.95); opacity: 1; }
  100% { transform: rotate(-0.5deg) scale(0.97, 1.04); opacity: 0.85; }
}
@keyframes tc-diya-glow {
  0% { transform: scale(0.9); opacity: 0.6; }
  100% { transform: scale(1.08); opacity: 0.95; }
}
@keyframes tc-diya-light {
  0% { transform: scale(0.2) translateY(10px); opacity: 0; }
  60% { opacity: 1; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
}
@keyframes tc-diya-ember-pulse {
  0% { transform: scale(0.8); opacity: 0.45; }
  100% { transform: scale(1.2); opacity: 1; }
}
@keyframes tc-diya-rise {
  0% { transform: translateY(0) scale(0.6); opacity: 0; }
  20% { opacity: 0.9; }
  100% { transform: translateY(-18px) scale(1); opacity: 0; }
}
.tc-diya-lit .tc-diya-glow,
.tc-diya-lit .tc-diya-flame,
.tc-diya-lit .tc-diya-flame-outer,
.tc-diya-lit .tc-diya-flame-mid,
.tc-diya-lit .tc-diya-flame-core,
.tc-diya-lit .tc-diya-spark,
.tc-diya-unlit .tc-diya-ember {
  transform-box: fill-box;
}
.tc-diya-lit .tc-diya-glow {
  transform-origin: 50% 50%;
  opacity: 0.85;
  animation: tc-diya-glow 2.4s ease-in-out infinite alternate;
}
.tc-diya-lit .tc-diya-flame {
  transform-origin: 50% 100%;
  animation: tc-diya-light 0.6s ease-out both;
}
.tc-diya-lit .tc-diya-flame-outer {
  transform-origin: 50% 100%;
  animation: tc-diya-sway-outer 1.6s ease-in-out infinite;
}
.tc-diya-lit .tc-diya-flame-mid {
  transform-origin: 50% 100%;
  animation: tc-diya-sway-mid 1.25s ease-in-out infinite;
}
.tc-diya-lit .tc-diya-flame-core {
  transform-origin: 50% 100%;
  animation: tc-diya-flicker-core 0.9s ease-in-out infinite alternate;
}
.tc-diya-lit .tc-diya-spark {
  transform-origin: 50% 50%;
  opacity: 0.85;
  animation: tc-diya-rise 2.2s ease-out infinite;
}
.tc-diya-unlit .tc-diya-ember {
  transform-origin: 50% 50%;
  animation: tc-diya-ember-pulse 1.8s ease-in-out infinite alternate;
}
@media (prefers-reduced-motion: reduce) {
  .tc-diya-lit .tc-diya-glow,
  .tc-diya-lit .tc-diya-flame,
  .tc-diya-lit .tc-diya-flame-outer,
  .tc-diya-lit .tc-diya-flame-mid,
  .tc-diya-lit .tc-diya-flame-core,
  .tc-diya-lit .tc-diya-spark,
  .tc-diya-unlit .tc-diya-ember {
    animation: none;
  }
}
`

const SPARKS = [
  { x: 37, y: 44, r: 1.5, delay: 0, duration: 2.2 },
  { x: 63, y: 38, r: 1.3, delay: 0.6, duration: 2.5 },
  { x: 52, y: 26, r: 1.2, delay: 1.2, duration: 2.0 },
  { x: 32, y: 56, r: 1.1, delay: 0.3, duration: 2.7 },
  { x: 68, y: 52, r: 1.2, delay: 0.9, duration: 2.3 },
  { x: 58, y: 20, r: 1.0, delay: 1.5, duration: 2.6 },
]

function StreakFlame({ lit = false, streak = 0 }) {
  const rawId = useId()
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const glowId = `tc-diya-glow-${id}`
  const clayId = `tc-diya-clay-${id}`
  const rimId = `tc-diya-rim-${id}`
  const sparkCount = streak >= 7 ? SPARKS.length : 3
  const glowRadius = streak >= 3 ? 42 : 30

  return (
    <div
      className={`shrink-0 ${lit ? 'tc-diya-lit' : 'tc-diya-unlit'}`}
      aria-hidden="true"
    >
      <style>{DIYA_CSS}</style>
      <svg viewBox="0 0 96 112" className="h-auto w-[88px]" role="presentation">
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={clayId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c2410c" />
            <stop offset="55%" stopColor="#9a3412" />
            <stop offset="100%" stopColor="#6b210d" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>
        </defs>

        {lit && (
          <circle
            className="tc-diya-glow"
            cx="50"
            cy="52"
            r={glowRadius}
            fill={`url(#${glowId})`}
          />
        )}

        <ellipse cx="50" cy="105" rx="22" ry="4" fill="#3f160a" opacity="0.55" />
        <path d="M8 82 L18 81 L16 92 Z" fill="#9a3412" />
        <path
          d="M10 85 C13 99 30 106 50 106 C70 106 87 99 90 85 C74 92 26 92 10 85 Z"
          fill={`url(#${clayId})`}
        />
        <ellipse cx="50" cy="85" rx="40" ry="9" fill={`url(#${rimId})`} />
        <ellipse cx="50" cy="84.5" rx="31" ry="5.5" fill="#5b1f0e" />
        <path
          d="M12 86 C26 94 74 94 88 86"
          stroke="#fdba74"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
          opacity="0.55"
        />
        <path d="M8 84 L1 77 C7 79 14 81 20 82 Z" fill="#b45309" />
        <path
          d="M50 86 L50 73"
          stroke="#3f160a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {lit && (
          <g className="tc-diya-flame">
            <g className="tc-diya-flame-outer">
              <path
                d="M50 16 C56 28 64 38 64 52 C64 65 58 76 50 77 C42 76 36 65 36 52 C36 38 44 28 50 16 Z"
                fill="#ea580c"
              />
            </g>
            <g className="tc-diya-flame-mid">
              <path
                d="M50 28 C54 38 59 46 59 56 C59 66 55 75 50 76 C45 75 41 66 41 56 C41 46 46 38 50 28 Z"
                fill="#fbbf24"
              />
            </g>
            <g className="tc-diya-flame-core">
              <path
                d="M50 42 C53 49 56 54 56 61 C56 68 54 74 50 75 C46 74 44 68 44 61 C44 54 47 49 50 42 Z"
                fill="#fef3c7"
              />
            </g>
          </g>
        )}

        {!lit && (
          <g className="tc-diya-ember">
            <circle cx="50" cy="71" r="5.5" fill="#fb923c" opacity="0.22" />
            <circle cx="50" cy="71" r="2.1" fill="#f97316" />
          </g>
        )}

        {lit &&
          SPARKS.slice(0, sparkCount).map((spark, index) => (
            <circle
              key={index}
              className="tc-diya-spark"
              cx={spark.x}
              cy={spark.y}
              r={spark.r}
              fill="#fbbf24"
              style={{ animationDelay: `${spark.delay}s`, animationDuration: `${spark.duration}s` }}
            />
          ))}
      </svg>
    </div>
  )
}

export default StreakFlame
