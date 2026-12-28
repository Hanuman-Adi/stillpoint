function FlowerIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <path d="M18 18v15" fill="none" stroke="#3F7A52" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 27c-5-5-8 0-5 2 2 1 4 0 5-2Z" fill="#7CAF68" />
      <g className="timer-runner-flower-petals" fill="var(--runner-accent)">
        <ellipse cx="18" cy="7.5" rx="3.7" ry="5.2" />
        <ellipse cx="24.8" cy="11.5" rx="3.7" ry="5.2" transform="rotate(60 24.8 11.5)" />
        <ellipse cx="24.8" cy="19.5" rx="3.7" ry="5.2" transform="rotate(120 24.8 19.5)" />
        <ellipse cx="18" cy="23.5" rx="3.7" ry="5.2" />
        <ellipse cx="11.2" cy="19.5" rx="3.7" ry="5.2" transform="rotate(60 11.2 19.5)" />
        <ellipse cx="11.2" cy="11.5" rx="3.7" ry="5.2" transform="rotate(120 11.2 11.5)" />
      </g>
      <circle className="timer-runner-flower-center" cx="18" cy="15.5" r="4.3" fill="#FFD76A" stroke="#9D6B2B" strokeWidth="1" />
      <circle cx="16.8" cy="14.4" r="1" fill="#FFF8D6" />
    </svg>
  )
}

function TimerRunner({
  progress,
  accent,
  feedback = null,
  resetKey,
  transitionMs = 1000,
}) {
  const percent = Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0
  const outcome = ['correct', 'wrong', 'timeout'].includes(feedback) ? feedback : 'none'

  return (
    <div
      className="timer-runner"
      aria-hidden="true"
      data-feedback={outcome}
      style={{
        '--runner-accent': accent,
        '--runner-glow': 'rgba(255, 231, 119, .72)',
        '--runner-progress': `${percent}%`,
        '--runner-transition': `${transitionMs}ms`,
      }}
    >
      <div className="timer-runner-track">
        <div className="timer-runner-lane" key={resetKey}>
          <svg
            className="timer-runner-character"
            viewBox="0 0 44 38"
            role="presentation"
          >
            <ellipse className="timer-runner-firefly-glow" cx="23" cy="21" rx="11" ry="9" fill="#FFE777" fillOpacity=".28" />
            <ellipse className="timer-runner-wing" cx="16.5" cy="12" rx="7" ry="3.4" fill="#E9FFF2" fillOpacity=".9" transform="rotate(-32 16.5 12)" />
            <ellipse className="timer-runner-wing" cx="28" cy="12" rx="7" ry="3.4" fill="#E9FFF2" fillOpacity=".82" transform="rotate(32 28 12)" />
            <path d="M20 17c-2 3-2 7 1 10l5 2 4-3-2-8-4-3Z" fill="#665126" stroke="#493C22" strokeWidth="1" />
            <ellipse cx="26" cy="25" rx="3.2" ry="4" fill="#FFE777" stroke="#A47B25" strokeWidth=".8" />
            <circle cx="21.5" cy="14.5" r="4.1" fill="#384A39" />
            <circle cx="22.8" cy="13.8" r="1.1" fill="#FFFFFF" />
            <path d="m20 11-2-3m5 3 2-3" fill="none" stroke="#384A39" strokeWidth="1" strokeLinecap="round" />
            <path d="m20 26-4 4m9-2 2 4" fill="none" stroke="#384A39" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
        <span className="timer-runner-prize">
          <FlowerIcon />
        </span>
      </div>
    </div>
  )
}

export default TimerRunner
