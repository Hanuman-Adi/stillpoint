import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import { SKILL_OPTIONS, TROUBLE_OPTIONS, skillForTrouble } from '../skills'

function ChooseSkill() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState('list')
  const [trouble, setTrouble] = useState(null)
  const [selectedSkill, setSelectedSkill] = useState(null)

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
          ) : step === 'list' ? (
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

              <button
                type="button"
                onClick={() => {
                  setTrouble(null)
                  setSelectedSkill(null)
                  setStep('question')
                }}
                className="w-full rounded-2xl border border-dashed border-teal-500/50 bg-slate-900/60 px-5 py-4 text-center transition hover:border-teal-400 hover:bg-slate-900"
              >
                <span className="block text-base font-semibold text-teal-300">Not sure?</span>
                <span className="mt-0.5 block text-sm text-slate-400">
                  Answer one quick question and we&apos;ll suggest a skill.
                </span>
              </button>
            </div>
          ) : step === 'question' ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                Not sure?
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                What troubles you most?
              </h2>
              <div className="mt-4 space-y-3">
                {TROUBLE_OPTIONS.map((option) => (
                  <button
                    key={option.skill}
                    type="button"
                    onClick={() => {
                      setTrouble(option.trouble)
                      setSelectedSkill(skillForTrouble(option.trouble))
                      setStep('confirm')
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3.5 text-left transition hover:border-teal-400 hover:bg-slate-900"
                  >
                    <span className="text-base font-medium text-slate-100">
                      {option.trouble}
                    </span>
                    <span aria-hidden="true" className="text-lg text-teal-400">
                      →
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStep('list')}
                className="mt-4 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Back to all skills
              </button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-teal-500/30 bg-slate-900 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                Not sure?
              </p>
              <p className="mt-2 text-sm text-slate-400">You said: “{trouble}”</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                {selectedSkill !== skillForTrouble(trouble) ? 'Your chosen skill' : 'Suggested skill'}
                : <span className="text-teal-300">{selectedSkill}</span>
              </h2>
              <p className="mt-2 text-base text-slate-300">
                {SKILL_OPTIONS.find((skill) => skill.name === selectedSkill)?.description}
              </p>
              {selectedSkill !== skillForTrouble(trouble) && (
                <p className="mt-2 text-xs text-slate-500">
                  We originally suggested {skillForTrouble(trouble)}. You can keep {selectedSkill} or
                  switch back.
                </p>
              )}

              <p className="mt-5 text-sm font-medium text-slate-300">
                Confirm or change the skill:
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SKILL_OPTIONS.map((option) => {
                  const active = option.name === selectedSkill
                  return (
                    <button
                      key={option.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSkill(option.name)}
                      className={
                        active
                          ? 'rounded-xl border border-teal-400 bg-teal-500/15 px-3 py-2.5 text-sm font-semibold text-teal-200'
                          : 'rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-950/60'
                      }
                    >
                      {option.name}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => navigate(`/before-test/${selectedSkill}`)}
                className="mt-4 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                Confirm and continue with {selectedSkill}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrouble(null)
                  setSelectedSkill(null)
                  setStep('question')
                }}
                className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Change my answer
              </button>
              <button
                type="button"
                onClick={() => setStep('list')}
                className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
              >
                Back to all skills
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default ChooseSkill
