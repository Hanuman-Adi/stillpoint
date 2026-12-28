import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import {
  QUIZ_OPTIONS,
  QUIZ_QUESTIONS,
  SKILLS,
  SKILL_OPTIONS,
  scoreQuiz,
} from '../skills'

function joinNames(names) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function skillDescription(name) {
  return SKILL_OPTIONS.find((skill) => skill.name === name)?.description ?? ''
}

function ChooseSkill() {
  const navigate = useNavigate()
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
                onClick={startQuiz}
                className="w-full rounded-2xl border border-dashed border-teal-500/50 bg-slate-900/60 px-5 py-4 text-center transition hover:border-teal-400 hover:bg-slate-900"
              >
                <span className="block text-base font-semibold text-teal-300">
                  Help me choose
                </span>
                <span className="mt-0.5 block text-sm text-slate-400">
                  Answer six quick questions and we&apos;ll suggest a skill.
                </span>
              </button>
            </div>
          ) : step === 'quiz' && currentQuestion ? (
            <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Help me choose
                </p>
                <p className="text-xs font-medium text-slate-400">
                  Question {questionIndex + 1} of {QUIZ_QUESTIONS.length}
                </p>
              </div>

              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {QUIZ_QUESTIONS.map((question, index) => (
                  <span
                    key={question.id}
                    className={`h-1.5 flex-1 rounded-full ${
                      index <= questionIndex ? 'bg-teal-500' : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>

              <h2 className="mt-5 text-2xl font-semibold leading-snug tracking-tight">
                {currentQuestion.text}
              </h2>
              <p className="mt-2 text-sm text-slate-400">How often is this true for you?</p>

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
                          ? 'flex w-full items-center justify-between rounded-xl border border-teal-400 bg-teal-500/15 px-4 py-3.5 text-left text-base font-semibold text-teal-200'
                          : 'flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3.5 text-left text-base font-medium text-slate-100 transition hover:border-teal-400 hover:bg-slate-900'
                      }
                    >
                      <span>{option.label}</span>
                      <span aria-hidden="true" className="text-lg text-teal-400">
                        →
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={goBackQuestion}
                className="mt-4 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-950/60"
              >
                {questionIndex === 0 ? 'Back to all skills' : 'Back'}
              </button>

              <p className="mt-4 text-center text-xs text-slate-500">
                This quiz is a guide, not a diagnosis.
              </p>
            </div>
          ) : result ? (
            <div className="mt-6 rounded-2xl border border-teal-500/30 bg-slate-900 p-5">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                Help me choose
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                {result.allNever
                  ? 'All answers were Never'
                  : result.recommended
                    ? `Recommended: ${result.recommended}`
                    : "It's a tie"}
              </h2>
              <p className="mt-2 text-base leading-7 text-slate-300">
                {result.allNever
                  ? "No skill scored higher. Pick whichever one you'd like to start with."
                  : result.recommended
                    ? skillDescription(result.recommended)
                    : `${joinNames(result.tied)} scored the same. Pick one to start with.`}
              </p>
              <p className="mt-2 text-sm font-medium text-amber-200">
                This is a guide, not a diagnosis.
              </p>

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
                              ? 'font-semibold text-teal-200'
                              : 'font-medium text-slate-300'
                          }
                        >
                          {skill}
                        </span>
                        <span className="text-slate-400">
                          {score} / {result.maxScore}
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-800"
                        role="progressbar"
                        aria-label={`${skill} score`}
                        aria-valuemin={0}
                        aria-valuemax={result.maxScore}
                        aria-valuenow={score}
                      >
                        <div
                          className={`h-full rounded-full ${
                            highlighted ? 'bg-teal-400' : 'bg-teal-600'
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
                  <p className="text-sm font-medium text-slate-300">
                    {result.recommended
                      ? 'Which answers led to this:'
                      : 'Which answers led to the tie:'}
                  </p>
                  <div className="mt-2 space-y-3">
                    {(result.recommended ? [result.recommended] : result.tied).map((skill) => (
                      <div
                        key={skill}
                        className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                      >
                        {!result.recommended && (
                          <p className="text-sm font-semibold text-teal-200">{skill}</p>
                        )}
                        <ul
                          className={`space-y-1.5 text-sm text-slate-300 ${
                            !result.recommended ? 'mt-1.5' : ''
                          }`}
                        >
                          {result.bySkill[skill].map((answer) => (
                            <li
                              key={answer.id}
                              className="flex items-start justify-between gap-3"
                            >
                              <span>{answer.text}</span>
                              <span className="shrink-0 font-semibold text-slate-100">
                                {answer.label}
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
                <p className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm leading-6 text-slate-300">
                  All {QUIZ_QUESTIONS.length} answers were Never, so no single skill scored higher.
                </p>
              )}

              {!result.recommended && (
                <div className="mt-5">
                  <p className="text-sm font-medium text-slate-300">
                    {result.allNever ? 'Pick any skill:' : 'Pick one of the tied skills:'}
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
                              ? 'rounded-xl border border-teal-400 bg-teal-500/15 px-3 py-2.5 text-sm font-semibold text-teal-200'
                              : 'rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-950/60'
                          }
                        >
                          {skill}
                        </button>
                      )
                    })}
                  </div>
                  {chosenSkill && (
                    <p className="mt-2 text-sm text-slate-400">
                      {skillDescription(chosenSkill)}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                disabled={!chosenSkill}
                onClick={() => chosenSkill && navigate(`/before-test/${chosenSkill}`)}
                className="mt-5 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Start with this
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-950/60"
              >
                Choose another
              </button>
            </div>
          ) : (
            <p className="mt-8 text-sm text-slate-400">Loading...</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default ChooseSkill
