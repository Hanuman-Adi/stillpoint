import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'

const SKILL_OPTIONS = [
  { name: 'Focus', description: 'Train your attention to stay present.' },
  { name: 'Patience', description: 'Slow down and stay steady.' },
  { name: 'Memory', description: 'Strengthen your recall.' },
]

function ChooseSkill() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function checkBefore() {
      try {
        const data = await api('/api/assessments?type=before', {
          headers: { Authorization: `Bearer ${getToken()}` },
        })
        if (cancelled) return

        if (data.assessment) {
          navigate('/home', { replace: true })
        } else {
          setChecking(false)
        }
      } catch (err) {
        if (cancelled) return

        if (err.status === 401) {
          clearToken()
          navigate('/login', { replace: true })
        } else {
          setError(err.message)
          setChecking(false)
        }
      }
    }

    checkBefore()
    return () => {
      cancelled = true
    }
  }, [navigate])

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="mt-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
            Your journey
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose your skill
          </h1>
          <p className="mt-2 text-base leading-7 text-slate-400">
            Pick one area to focus on. You'll answer five quick questions before you begin.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          {checking ? (
            <p className="mt-8 text-sm text-slate-400">Checking your progress...</p>
          ) : (
            <div className="mt-6 space-y-3">
              {SKILL_OPTIONS.map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => navigate(`/before-test/${skill.name}`)}
                  className="flex min-h-24 w-full items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 text-left transition hover:border-teal-400 hover:bg-slate-900/60 active:scale-[0.99]"
                >
                  <span>
                    <span className="block text-xl font-semibold text-slate-100">
                      {skill.name}
                    </span>
                    <span className="mt-1 block text-sm text-slate-400">
                      {skill.description}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-2xl text-teal-400">
                    →
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default ChooseSkill
