import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import { QUESTIONS, RATINGS } from '../assessmentQuestions'
import { useLanguage } from '../LanguageContext'

function AfterTest() {
  const navigate = useNavigate()
  const { t } = useLanguage()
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
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col">
        <AppHeader />

        <section className="mt-8 flex flex-1 flex-col">
          <div className="flex items-center justify-between gap-3 text-sm text-[#565C7E]">
            <span>{skill ? t('after.label', { skill }) : t('after.title')}</span>
            <span>
              {t('common.questionOf', { current: step + 1, total: QUESTIONS.length })}
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#C9D4E8]">
            <div
              className="h-full rounded-full bg-[#5B4BCF] transition-all"
              style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="mt-8 flex-1">
            <p className="text-sm font-semibold text-[#5B4BCF]">
              {question ? t(question.label) : t('after.title')}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-[#2B2F45] sm:text-4xl">
              {question ? t(question.prompt) : t('after.loading')}
            </h1>
            <p className="mt-3 text-sm text-[#565C7E]">{t('after.rate')}</p>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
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
                        ? 'border-[#5B4BCF] bg-[#F4F7FD] text-[#2B2F45]'
                        : 'border-[#B9C3D8] bg-[#DCE3F0] text-[#2B2F45] hover:border-[#5B4BCF]'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${
                        isSelected
                          ? 'bg-[#5B4BCF] text-white'
                          : 'bg-[#F4F7FD] text-[#2B2F45]'
                      }`}
                    >
                      {rating.value}
                    </span>
                    <span>{t(rating.label)}</span>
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
              className="flex-1 rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-4 py-4 text-base font-semibold text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD] disabled:opacity-60"
            >
              {t('common.back')}
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!selected || saving || !ready}
              className="flex-[2] rounded-xl bg-[#5B4BCF] px-4 py-4 text-base font-semibold text-white transition hover:bg-[#4A3CB8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? t('common.saving') : isLast ? t('common.finish') : t('common.next')}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}

export default AfterTest
