import { useEffect, useRef, useState } from 'react'

function BreathingPause({ seconds = 20, onDone }) {
  const [secondsLeft, setSecondsLeft] = useState(seconds)
  const finishedRef = useRef(false)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (!finishedRef.current) {
        finishedRef.current = true
        onDoneRef.current(true)
      }
      return
    }

    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  function handleSkip() {
    if (finishedRef.current) return
    finishedRef.current = true
    onDoneRef.current(false)
  }

  const progress = ((seconds - secondsLeft) / seconds) * 100

  return (
    <section
      aria-label="Breathing pause"
      className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl sm:p-8"
    >
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
        Breathing pause
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Take a slow breath</h1>
      <p className="mt-3 text-base leading-7 text-slate-400">
        Let your shoulders drop. Inhale gently, then exhale slowly.
      </p>

      <div className="relative mx-auto mt-6 flex h-40 w-40 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-full bg-teal-500/20" />
        <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-teal-400/40 bg-slate-900 text-3xl font-semibold text-teal-200">
          {secondsLeft}s
        </div>
      </div>

      <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-teal-500 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="mt-6 w-full rounded-xl border border-slate-700 px-4 py-3.5 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
      >
        Skip pause
      </button>
      <p className="mt-3 text-center text-sm text-slate-500">
        The next round starts automatically when the timer ends.
      </p>
    </section>
  )
}

export default BreathingPause
