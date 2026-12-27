import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import { nextGameAfterBreathing } from '../dailyChallenge'

function Breathing() {
  const navigate = useNavigate()
  const location = useLocation()
  const nextGame = nextGameAfterBreathing(location.state)
  const [round, setRound] = useState(0)
  const [completed, setCompleted] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader researchId="breathing" onInfoOpenChange={setInfoOpen} />

        {completed === null ? (
          <BreathingPause
            key={round}
            eyebrow="Breathing"
            hint="Come back to this page any time you need a calm pause."
            paused={infoOpen}
            onDone={(didComplete) => setCompleted(didComplete)}
          />
        ) : (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center shadow-xl sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
              Breathing
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {completed ? 'Nicely done' : 'Paused for now'}
            </h1>
            <p className="mt-3 text-base leading-7 text-slate-400">
              {completed
                ? 'You finished your breathing session. Notice how you feel.'
                : 'You can return to this breathing space whenever you like.'}
            </p>

            {nextGame && (
              <button
                type="button"
                onClick={() => navigate(nextGame.to)}
                className="mt-6 w-full rounded-xl bg-teal-500 px-4 py-3.5 font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                Go to {nextGame.name}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/home')}
              className={
                nextGame
                  ? 'mt-3 w-full rounded-xl border border-slate-700 px-4 py-3.5 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-950/60'
                  : 'mt-6 w-full rounded-xl bg-teal-500 px-4 py-3.5 font-semibold text-slate-950 transition hover:bg-teal-400'
              }
            >
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => {
                setCompleted(null)
                setRound((current) => current + 1)
              }}
              className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3.5 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-950/60"
            >
              Breathe again
            </button>
          </section>
        )}
      </div>
    </main>
  )
}

export default Breathing
