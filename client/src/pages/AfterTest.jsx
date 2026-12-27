import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import { QUESTIONS, RATINGS } from '../assessmentQuestions'

function AfterTest() {
  const navigate = useNavigate()
  const [skill, setSkill] = useState(null)
  const [ready, setReady] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    const headers = { Authorization: `Bearer ${getToken()}` }

    async function loadSkill() {
      try {
        const [beforeData, afterData] = await Promise.all([
          api('/api/assessments?type=before', { headers }),
          api('/api/assessments?type=after', { headers }),
        ])
        if (cancelled) return

        if (afterData.assessment) {
          navigate('/dashboard', { replace: true })
          return
        }
        if (!beforeData.assessment) {
          navigate('/home', { replace: true })
          return
        }

        setSkill(beforeData.assessment.skill)
        setReady(true)
      } catch (err) {
        if (cancelled) return

        if (err.status === 401) {
          clearToken()
          navigate('/login', { replace: true })
        } else {
          setError(err.message)
          setReady(true)
        }
      }
    }

    loadSkill()
    return () => {
      cancelled = true
    }
  }, [navigate])

  const question = QUESTIONS[step]
  const selected = answers[question?.key]
  const isLast = step === QUESTIONS.length - 1

  function choose(value) {
    setAnswers((current) => ({ ...current, [question.key]: value }))
  }

  async function goNext() {
    if (!selected || saving) return

    if (!isLast) {
      setError('')
      setStep(step + 1)
      return
    }

    setError('')
    setSaving(true)

    try {
      await api('/api/assessments', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ type: 'after', skill, answers }),
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err.status === 401) {
        clearToken()
        navigate('/login', { replace: true })
      } else if (err.status === 409) {
        navigate('/dashboard', { replace: true })
      } else {
        setError(err.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col">
        <AppHeader />

        <section className="mt-8 flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 text-sm text-slate-400">
            <span>After test{skill ? ` · ${skill}` : ''}</span>
            <span>
              Question {step + 1} of {QUESTIONS.length}
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-teal-500 transition-all"
              style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="mt-8 flex-1">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
              {question?.label ?? 'After test'}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {question?.prompt ?? 'Loading the after test...'}
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              Rate from 1 (not at all) to 5 (very much) — same questions as the before test.
            </p>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <div className="mt-6 space-y-3">
              {RATINGS.map((rating) => {
                const isSelected = selected === rating.value

                return (
                  <button
                    key={rating.value}
                    type="button"
                    onClick={choose}
                    aria-pressed={isSelected}
                    className={`flex min-h-16 w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left text-lg font-medium transition active:scale-[0.99] ${
                      isSelected
                        ? 'border-teal-400 bg-teal-500/15 text-teal-100'
                        : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${
                        isSelected
                          ? 'bg-teal-400 text-slate-950'
                          : 'bg-slate-800 text-slate-100'
                      }`}
                    >
                      {rating.value}
                    </span>
                    <span>{rating.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-8 flex gap-3 pb-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              disabled={saving}
              className="flex-1 rounded-xl border border-slate-700 px-4 py-4 text-base font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900 disabled:opacity-60"
            >
              Back
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!selected || saving || !ready}
              className="flex-[2] rounded-xl bg-teal-500 px-4 py-4 text-base font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? 'Saving...' : isLast ? 'Finish' : 'Next'}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}

export default AfterTest
