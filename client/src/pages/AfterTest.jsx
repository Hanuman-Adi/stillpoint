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

  const RATING_STYLES = {
    1: { bg: 'bg-[#FDF0F0]', border: 'border-[#E5B8B8]', badge: 'bg-[#C96B6B] text-white', hover: 'hover:border-[#C96B6B]' },
    2: { bg: 'bg-[#FBE9DD]', border: 'border-[#EAC4A8]', badge: 'bg-[#D68B55] text-white', hover: 'hover:border-[#D68B55]' },
    3: { bg: 'bg-[#FAF3DC]', border: 'border-[#E5D39C]', badge: 'bg-[#B8923A] text-white', hover: 'hover:border-[#B8923A]' },
    4: { bg: 'bg-[#EEE8F2]', border: 'border-[#CDBFD8]', badge: 'bg-[#6F5B7E] text-white', hover: 'hover:border-[#6F5B7E]' },
    5: { bg: 'bg-[#E6EEE7]', border: 'border-[#BDD2BF]', badge: 'bg-[#5E725F] text-white', hover: 'hover:border-[#5E725F]' },
  }

  return (
    <main className="min-h-dvh px-4 pb-10 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col">
        <AppHeader />

        <section className="np-card tc-page-enter mt-4 flex flex-col p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3 text-sm text-[var(--tc-muted)]">
            <span className="font-medium">{skill ? t('after.label', { skill: t(`skill.${skill}`) }) : t('after.title')}</span>
            <span>
              {t('common.questionOf', { current: step + 1, total: QUESTIONS.length })}
            </span>
          </div>

          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--tc-pale-sage)]">
            <div
              className="h-full rounded-full bg-[var(--tc-plum)] transition-all duration-300"
              style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-[var(--tc-plum)]">
              {question ? t(question.label) : t('after.title')}
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-snug text-[var(--tc-charcoal)] sm:text-3xl">
              {question ? t(question.prompt) : t('after.loading')}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--tc-muted)]">{t('after.rate')}</p>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
              >
                {error}
              </p>
            )}

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              {RATINGS.map((rating) => {
                const isSelected = selected === rating.value
                const style = RATING_STYLES[rating.value]

                return (
                  <button
                    key={rating.value}
                    type="button"
                    onClick={() => choose(rating.value)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[60px] flex-row items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm font-bold text-[#2F3033] transition hover:-translate-y-0.5 active:scale-[0.98] sm:min-h-[108px] sm:flex-col sm:justify-center sm:gap-2 sm:text-center ${style.bg} ${style.border} ${style.hover} ${
                      isSelected ? 'ring-2 ring-[var(--tc-plum)] ring-offset-2 shadow-md' : ''
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base font-bold ${style.badge}`}
                    >
                      {rating.value}
                    </span>
                    <span className="leading-snug">{t(rating.label)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              disabled={saving}
              className="np-btn flex-1 px-4 py-3 text-base disabled:opacity-60"
            >
              {t('common.back')}
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!selected || saving || !ready}
              className="flex-[2] rounded-xl bg-[var(--tc-plum)] px-4 py-4 text-base font-semibold text-white transition hover:bg-[var(--tc-plum-deep)] disabled:cursor-not-allowed disabled:opacity-40"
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
