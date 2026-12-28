import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'
import {
  QUIZ_OPTIONS,
  QUIZ_QUESTIONS,
  SKILLS,
  SKILL_OPTIONS,
  scoreQuiz,
} from '../skills'

function joinNames(names, andWord) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} ${andWord} ${names[names.length - 1]}`
}

function skillDescription(name) {
  return SKILL_OPTIONS.find((skill) => skill.name === name)?.description ?? ''
}

function ChooseSkill() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState('list')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState([])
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

  const result = step === 'result' ? scoreQuiz(answers) : null
  const currentQuestion = QUIZ_QUESTIONS[questionIndex]
  const choiceSkills = result
    ? result.allNever
      ? SKILLS
      : result.recommended
        ? []
        : result.tied
    : []
  const chosenSkill = selectedSkill ?? result?.recommended ?? null

  function startQuiz() {
    setQuestionIndex(0)
    setAnswers([])
    setSelectedSkill(null)
    setStep('quiz')
  }

  function backToList() {
    setQuestionIndex(0)
    setAnswers([])
    setSelectedSkill(null)
    setStep('list')
  }

  function answerQuestion(value) {
    const nextAnswers = [...answers]
    nextAnswers[questionIndex] = value

    if (questionIndex === QUIZ_QUESTIONS.length - 1) {
      const nextResult = scoreQuiz(nextAnswers)
      setAnswers(nextAnswers)
      setSelectedSkill(nextResult.recommended)
      setStep('result')
      return
    }

    setAnswers(nextAnswers)
    setQuestionIndex((current) => current + 1)
  }

  function goBackQuestion() {
    if (questionIndex === 0) {
      backToList()
    } else {
      setQuestionIndex((current) => current - 1)
    }
  }

  return (
    <main className="min-h-dvh px-4 pb-10 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <AppHeader />

        <section className="np-card tc-page-enter mt-4 p-5 sm:p-7">
          <p className="text-sm font-semibold text-[var(--tc-plum)]">{t('choose.eyebrow')}</p>
          <h1 className="mt-1 text-2xl font-bold text-[var(--tc-charcoal)] sm:text-3xl">
            {t('choose.title')}
          </h1>
          <p className="mt-1 text-sm leading-6 text-[var(--tc-muted)] sm:text-base">{t('choose.subtitle')}</p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
            >
              {error}
            </p>
          )}

          {checking ? (
            <p className="mt-6 text-sm text-[var(--tc-muted)]">{t('choose.checking')}</p>
          ) : step === 'list' ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {SKILL_OPTIONS.map((skill) => {
                  const tint =
                    skill.name === 'Focus'
                      ? 'border-[#C7DBC9] bg-[#E6EEE7]/80 hover:border-[#5E725F]'
                      : skill.name === 'Patience'
                        ? 'border-[#EBC8B3] bg-[#F2D8C9]/70 hover:border-[#6F5B7E]'
                        : skill.name === 'Flexibility'
                          ? 'border-[#B9D3DB] bg-[#E3F0F4]/80 hover:border-[#4D7C8A]'
                          : 'border-[#D9CEE6] bg-[#EEE8F2]/80 hover:border-[#6F5B7E]'
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => navigate(`/before-test/${skill.name}`)}
                      className={`flex min-h-[120px] flex-col justify-between rounded-2xl border-2 p-4 text-left text-[var(--tc-charcoal)] transition hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${tint}`}
                    >
                      <div>
                        <span className="block text-xl font-bold text-[var(--tc-charcoal)]">
                          {t(`skill.${skill.name}`)}
                        </span>
                        <span className="mt-1 block text-sm text-[var(--tc-muted)]">
                          {t(skill.description)}
                        </span>
                      </div>
                      <span aria-hidden="true" className="mt-3 self-end text-xl font-bold text-[var(--tc-plum)]">
                        →
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={startQuiz}
                className="w-full rounded-2xl border-2 border-dashed border-[var(--tc-plum)] bg-white/75 px-5 py-3.5 text-center transition hover:bg-[var(--tc-lavender)]"
              >
                <span className="block text-base font-bold text-[var(--tc-charcoal)]">
                  {t('choose.helpMeChoose')}
                </span>
                <span className="mt-0.5 block text-sm text-[var(--tc-muted)]">
                  {t('choose.helpDescription')}
                </span>
              </button>
            </div>
          ) : step === 'quiz' && currentQuestion ? (
            <div className="mt-5 rounded-2xl border border-[var(--tc-border)] bg-white/75 p-5 text-[var(--tc-charcoal)]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[var(--tc-plum)]">{t('choose.helpMeChoose')}</p>
                <p className="text-xs font-medium text-[var(--tc-muted)]">
                  {t('common.questionOf', {
                    current: questionIndex + 1,
                    total: QUIZ_QUESTIONS.length,
                  })}
                </p>
              </div>

              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {QUIZ_QUESTIONS.map((question, index) => (
                  <span
                    key={question.id}
                    className={`h-1.5 flex-1 rounded-full ${
                      index <= questionIndex ? 'bg-[var(--tc-plum)]' : 'bg-[var(--tc-pale-sage)]'
                    }`}
                  />
                ))}
              </div>

              <h2 className="mt-4 text-xl font-bold leading-snug text-[var(--tc-charcoal)] sm:text-2xl">
                {t(currentQuestion.text)}
              </h2>
              <p className="mt-1 text-sm text-[var(--tc-muted)]">{t('choose.howOften')}</p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {QUIZ_OPTIONS.map((option) => {
                  const active = answers[questionIndex] === option.value
                  const colorStyle =
                    option.value === 0
                      ? 'border-[#5E725F]/40 bg-[#E6EEE7] text-[#2F3033] hover:bg-[#D4E4D6]'
                      : option.value === 1
                        ? 'border-[#D69A4A]/50 bg-[#F2D8C9] text-[#2F3033] hover:bg-[#ECC7B2]'
                        : 'border-[#6F5B7E]/45 bg-[#EEE8F2] text-[#2F3033] hover:bg-[#DFD4E8]'
                  return (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => answerQuestion(option.value)}
                      className={`flex min-h-[54px] items-center justify-center rounded-xl border-2 px-4 py-3 text-base font-bold transition hover:-translate-y-0.5 ${colorStyle} ${
                        active ? 'ring-2 ring-[var(--tc-plum)] ring-offset-1' : ''
                      }`}
                    >
                      {t(option.label)}
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={goBackQuestion}
                  className="np-btn px-4 py-2 text-sm"
                >
                  {questionIndex === 0 ? t('choose.backToAllSkills') : t('common.back')}
                </button>
                <p className="text-xs text-[var(--tc-faint)]">{t('choose.quizNote')}</p>
              </div>
            </div>
          ) : result ? (
            <div className="mt-6 rounded-2xl border border-[var(--tc-border)] bg-[var(--tc-cream)] p-5 text-[var(--tc-charcoal)] shadow-[var(--tc-shadow)]">
              <p className="text-xs font-semibold text-[var(--tc-plum)]">{t('choose.helpMeChoose')}</p>
              <h2 className="mt-2 text-2xl font-semibold text-[var(--tc-charcoal)]">
                {result.allNever
                  ? t('choose.resultAllNever')
                  : result.recommended
                    ? t('choose.resultRecommended', { skill: result.recommended })
                    : t('choose.resultTie')}
              </h2>
              <p className="mt-2 text-base leading-7 text-[var(--tc-muted)]">
                {result.allNever
                  ? t('choose.allNeverHelp')
                  : result.recommended
                    ? t(skillDescription(result.recommended))
                    : t('choose.tieHelp', {
                        names: joinNames(result.tied, t('common.and')),
                      })}
              </p>
              <p className="mt-2 text-sm font-medium text-[#7A5210]">{t('choose.guideNote')}</p>

              <div className="mt-5 space-y-3">
                {SKILLS.map((skill) => {
                  const score = result.scores[skill]
                  const percent =
                    result.maxScore > 0 ? Math.round((score / result.maxScore) * 100) : 0
                  const highlighted = !result.allNever && score === result.highest

                  return (
                    <div key={skill}>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span
                          className={
                            highlighted
                              ? 'font-semibold text-[var(--tc-charcoal)]'
                              : 'font-medium text-[var(--tc-muted)]'
                          }
                        >
                          {skill}
                        </span>
                        <span className="text-[var(--tc-muted)]">
                          {score} / {result.maxScore}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--tc-pale-sage)]"
                        role="progressbar"
                        aria-label={t('choose.ariaScore', { skill })}
                        aria-valuemin={0}
                        aria-valuemax={result.maxScore}
                        aria-valuenow={score}
                      >
                        <div
                          className={`h-full rounded-full ${
                            highlighted ? 'bg-[var(--tc-plum)]' : 'bg-[#8FC9AA]'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              {!result.allNever && (
                <div className="mt-5">
                  <p className="text-sm font-medium text-[var(--tc-muted)]">
                    {result.recommended ? t('choose.whichAnswers') : t('choose.whichAnswersTie')}
                  </p>
                  <div className="mt-2 space-y-3">
                    {(result.recommended ? [result.recommended] : result.tied).map((skill) => (
                      <div
                        key={skill}
                        className="rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-3"
                      >
                        {!result.recommended && (
                          <p className="text-sm font-semibold text-[var(--tc-charcoal)]">{skill}</p>
                        )}
                        <ul
                          className={`space-y-1.5 text-sm text-[var(--tc-muted)] ${
                            !result.recommended ? 'mt-1.5' : ''
                          }`}
                        >
                          {result.bySkill[skill].map((answer) => (
                            <li
                              key={answer.id}
                              className="flex items-start justify-between gap-3"
                            >
                              <span>{t(answer.text)}</span>
                              <span className="shrink-0 font-semibold text-[var(--tc-charcoal)]">
                                {t(answer.label)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.allNever && (
                <p className="mt-5 rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-3 text-sm leading-6 text-[var(--tc-muted)]">
                  {t('choose.allNeverCount', { count: QUIZ_QUESTIONS.length })}
                </p>
              )}

              {!result.recommended && (
                <div className="mt-5">
                  <p className="text-sm font-medium text-[var(--tc-muted)]">
                    {result.allNever ? t('choose.pickAny') : t('choose.pickTied')}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {choiceSkills.map((skill) => {
                      const active = chosenSkill === skill
                      return (
                        <button
                          key={skill}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedSkill(skill)}
                          className={
                            active
                              ? 'rounded-xl border border-[var(--tc-plum)] bg-[var(--tc-white)] px-3 py-2.5 text-sm font-semibold text-[var(--tc-charcoal)]'
                              : 'rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-3 py-2.5 text-sm font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]'
                          }
                        >
                          {skill}
                        </button>
                      )
                    })}
                  </div>
                  {chosenSkill && (
                    <p className="mt-2 text-sm text-[var(--tc-muted)]">{t(skillDescription(chosenSkill))}</p>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={!chosenSkill}
                onClick={() => chosenSkill && navigate(`/before-test/${chosenSkill}`)}
                className="mt-5 w-full rounded-xl bg-[var(--tc-plum)] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[var(--tc-plum-deep)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('choose.startWith')}
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-3 text-sm font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]"
              >
                {t('choose.chooseAnother')}
              </button>
            </div>
          ) : (
            <p className="mt-8 text-sm text-[var(--tc-muted)]">{t('choose.loading')}</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default ChooseSkill
