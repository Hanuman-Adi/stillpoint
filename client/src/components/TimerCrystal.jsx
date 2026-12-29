function TimerCrystal({ feedback = null, resetKey }) {
  const outcome = ['correct', 'wrong', 'timeout'].includes(feedback) ? feedback : 'none'

  return (
    <div
      className="timer-crystal"
      aria-hidden="true"
      data-feedback={outcome}
    >
      <svg key={resetKey} viewBox="0 0 32 36" role="presentation">
        <path className="timer-crystal-shard timer-crystal-shard-left" d="M16 3 5 12l5 19 6 3Z" />
        <path className="timer-crystal-shard timer-crystal-shard-right" d="m16 3 11 9-5 19-6 3Z" />
        <path className="timer-crystal-facet" d="m16 3 1 31M5 12l11 5 11-5M10 31l6-14 6 14" />
        <path className="timer-crystal-crack" d="m16 10-3 6 4 3-4 6" />
      </svg>
    </div>
  )
}

export default TimerCrystal
