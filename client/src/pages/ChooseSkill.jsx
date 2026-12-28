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
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="mt-8">
          <p className="text-sm font-semibold text-[#2E7D5B]">{t('choose.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#18392B] sm:text-4xl">
            {t('choose.title')}
          </h1>
          <p className="mt-2 text-base leading-7 text-[#3C5A4B]">{t('choose.subtitle')}</p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
            >
              {error}
            </p>
          )}

          {checking ? (
            <p className="mt-8 text-sm text-[#5E7A6B]">{t('choose.checking')}</p>
          ) : step === 'list' ? (
            <div className="mt-6 space-y-3">
              {SKILL_OPTIONS.map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => navigate(`/before-test/${skill.name}`)}
                  className="flex min-h-24 w-full items-center justify-between gap-4 rounded-2xl border border-[#DCE9DF] bg-white p-5 text-left text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.05)] transition hover:border-[#2E7D5B] hover:bg-[#F8FBF8] active:scale-[0.99]"
                >
                  <span>
                    <span className="block text-xl font-semibold text-[#18392B]">
                      {skill.name}
                    </span>
                    <span className="mt-1 block text-sm text-[#5E7A6B]">
                      {t(skill.description)}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-2xl text-[#2E7D5B]">
                    →
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={startQuiz}
                className="w-full rounded-2xl border border-dashed border-[#2E7D5B] bg-white px-5 py-4 text-center transition hover:bg-[#F1F8F3]"
              >
                <span className="block text-base font-semibold text-[#18392B]">
                  {t('choose.helpMeChoose')}
                </span>
                <span className="mt-0.5 block text-sm text-[#5E7A6B]">
                  {t('choose.helpDescription')}
                </span>
              </button>
            </div>
          ) : step === 'quiz' && currentQuestion ? (
            <div className="mt-6 rounded-2xl border border-[#DCE9DF] bg-white p-5 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)]">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#2E7D5B]">{t('choose.helpMeChoose')}</p>
                <p className="text-xs font-medium text-[#5E7A6B]">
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
                      index <= questionIndex ? 'bg-[#2E7D5B]' : 'bg-[#E3EEE6]'
                    }`}
                  />
                ))}
              </div>

              <h2 className="mt-5 text-2xl font-semibold leading-snug text-[#18392B]">
                {t(currentQuestion.text)}
              </h2>
              <p className="mt-2 text-sm text-[#5E7A6B]">{t('choose.howOften')}</p>

              <div className="mt-4 space-y-2">
                {QUIZ_OPTIONS.map((option) => {
                  const active = answers[questionIndex] === option.value
                  return (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => answerQuestion(option.value)}
                      className={
                        active
                          ? 'flex w-full items-center justify-between rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] px-4 py-3.5 text-left text-base font-semibold text-[#18392B]'
                          : 'flex w-full items-center justify-between rounded-xl border border-[#CFE0D5] bg-[#F8FBF8] px-4 py-3.5 text-left text-base font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-white'
                      }
                    >
                      <span>{t(option.label)}</span>
                      <span aria-hidden="true" className="text-lg text-[#2E7D5B]">
                        →
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={goBackQuestion}
                className="mt-4 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-3 text-sm font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
              >
                {questionIndex === 0 ? t('choose.backToAllSkills') : t('common.back')}
              </button>

              <p className="mt-4 text-center text-xs text-[#70897B]">{t('choose.quizNote')}</p>
            </div>
          ) : result ? (
            <div className="mt-6 rounded-2xl border border-[#DCE9DF] bg-white p-5 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)]">
              <p className="text-xs font-semibold text-[#2E7D5B]">{t('choose.helpMeChoose')}</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#18392B]">
                {result.allNever
                  ? t('choose.resultAllNever')
                  : result.recommended
                    ? t('choose.resultRecommended', { skill: result.recommended })
                    : t('choose.resultTie')}
              </h2>
              <p className="mt-2 text-base leading-7 text-[#3C5A4B]">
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
                              ? 'font-semibold text-[#18392B]'
                              : 'font-medium text-[#3C5A4B]'
                          }
                        >
                          {skill}
                        </span>
                        <span className="text-[#5E7A6B]">
                          {score} / {result.maxScore}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#E3EEE6]"
                        role="progressbar"
                        aria-label={t('choose.ariaScore', { skill })}
                        aria-valuemin={0}
                        aria-valuemax={result.maxScore}
                        aria-valuenow={score}
                      >
                        <div
                          className={`h-full rounded-full ${
                            highlighted ? 'bg-[#2E7D5B]' : 'bg-[#8FC9AA]'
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
                  <p className="text-sm font-medium text-[#3C5A4B]">
                    {result.recommended ? t('choose.whichAnswers') : t('choose.whichAnswersTie')}
                  </p>
                  <div className="mt-2 space-y-3">
                    {(result.recommended ? [result.recommended] : result.tied).map((skill) => (
                      <div
                        key={skill}
                        className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-3"
                      >
                        {!result.recommended && (
                          <p className="text-sm font-semibold text-[#18392B]">{skill}</p>
                        )}
                        <ul
                          className={`space-y-1.5 text-sm text-[#3C5A4B] ${
                            !result.recommended ? 'mt-1.5' : ''
                          }`}
                        >
                          {result.bySkill[skill].map((answer) => (
                            <li
                              key={answer.id}
                              className="flex items-start justify-between gap-3"
                            >
                              <span>{t(answer.text)}</span>
                              <span className="shrink-0 font-semibold text-[#18392B]">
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
                <p className="mt-5 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-3 text-sm leading-6 text-[#3C5A4B]">
                  {t('choose.allNeverCount', { count: QUIZ_QUESTIONS.length })}
                </p>
              )}

              {!result.recommended && (
                <div className="mt-5">
                  <p className="text-sm font-medium text-[#3C5A4B]">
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
                              ? 'rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] px-3 py-2.5 text-sm font-semibold text-[#18392B]'
                              : 'rounded-xl border border-[#CFE0D5] bg-white px-3 py-2.5 text-sm font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]'
                          }
                        >
                          {skill}
                        </button>
                      )
                    })}
                  </div>
                  {chosenSkill && (
                    <p className="mt-2 text-sm text-[#5E7A6B]">{t(skillDescription(chosenSkill))}</p>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={!chosenSkill}
                onClick={() => chosenSkill && navigate(`/before-test/${chosenSkill}`)}
                className="mt-5 w-full rounded-xl bg-[#2E7D5B] px-4 py-4 text-lg font-semibold text-white transition hover:bg-[#25684B] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('choose.startWith')}
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-3 text-sm font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
              >
                {t('choose.chooseAnother')}
              </button>
            </div>
          ) : (
            <p className="mt-8 text-sm text-[#5E7A6B]">{t('choose.loading')}</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default ChooseSkill
