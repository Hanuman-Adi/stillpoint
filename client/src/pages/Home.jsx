import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'

const CALM_MATH = { to: '/games/calm-math', label: "Start Calm Math Sprint (Patience)" }
const PATTERN_RECALL = { to: '/games/pattern-recall', label: 'Play Pattern Recall (Memory)' }

function Home() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [assessment, setAssessment] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    const headers = { Authorization: `Bearer ${getToken()}` }

    async function loadHome() {
      try {
        const [meData, assessmentData] = await Promise.all([
          api('/api/me', { headers }),
          api('/api/assessments?type=before', { headers }),
        ])
        if (cancelled) return

        if (!assessmentData.assessment) {
          navigate('/choose-skill', { replace: true })
          return
        }

        setUser(meData.user)
        setAssessment(assessmentData.assessment)
      } catch (err) {
        if (cancelled) return

        if (err.status === 401) {
          clearToken()
          navigate('/login', { replace: true })
        } else {
          setError(err.message)
        }
      }
    }

    loadHome()
    return () => {
      cancelled = true
    }
  }, [navigate])

  const [firstGame, secondGame] =
    assessment && assessment.skill === 'Memory'
      ? [PATTERN_RECALL, CALM_MATH]
      : [CALM_MATH, PATTERN_RECALL]

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
          {error ? (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          ) : user && assessment ? (
            <>
              <p className="text-sm text-slate-400">Signed in as @{user.username}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Welcome, {user.name}
              </h1>

              <div className="mt-6 rounded-xl border border-teal-500/30 bg-teal-500/10 p-5">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Your chosen skill
                </p>
                <p className="mt-1 text-3xl font-semibold text-teal-200">
                  {assessment.skill}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(firstGame.to)}
                className="mt-6 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                {firstGame.label}
              </button>

              <button
                type="button"
                onClick={() => navigate(secondGame.to)}
                className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-4 text-lg font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
              >
                {secondGame.label}
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-base font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
              >
                View dashboard (streaks &amp; badges)
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-400">Loading your home...</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default Home
