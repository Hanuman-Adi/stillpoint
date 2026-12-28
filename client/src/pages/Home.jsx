import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import ReflectionQuestion from '../components/ReflectionQuestion'
import RemindersCard from '../components/RemindersCard'
import StreakFlame from '../components/StreakFlame'
import {
  MOODS,
  loadTodayMood,
  localToday,
  saveTodayMood,
  todayGameFor,
} from '../dailyChallenge'
import { POINTS_PER_GAME, currentStreak, streakWeek, totalPoints } from '../dashboardLogic'
import { filterCurrentSessions, mainGameFor, otherGamesFor, skillGamesFor } from '../gamesList'
import {
  GUIDE_STEPS,
  guideStep,
  loadGuide,
  missionForSkill,
  previousSessionForGame,
  saveGuide,
  scoreSummary,
  tipForGame,
  todaySessionForGame,
} from '../sessionGuide'

function ProgressSteps({ currentStep, done }) {
  const allComplete = done && currentStep === 5

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
          Today&apos;s session
        </p>
        <p className="text-xs text-slate-400">Step {currentStep} of 5</p>
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-1.5" aria-label="Session progress">
        {GUIDE_STEPS.map((label, index) => {
          const number = index + 1
          const complete = allComplete || number < currentStep
          const active = number === currentStep
          return (
            <li
              key={label}
              aria-current={active ? 'step' : undefined}
              className="text-center"
            >
              <div
                className={`h-1.5 rounded-full ${
                  complete ? 'bg-teal-400' : active ? 'bg-teal-500' : 'bg-slate-800'
                }`}
              />
              <p
                className={`mt-1.5 text-[11px] font-medium ${
                  active ? 'text-teal-200' : complete ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {label}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function StreakCard({ streak, week, playedToday }) {
  return (
    <section className="mt-5 rounded-xl border border-slate-800 bg-slate-950/60 p-4" aria-label="Streak">
      <div className="flex items-center gap-3">
        <StreakFlame lit={playedToday} streak={streak} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
            7-day streak
          </p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-5xl font-semibold leading-none tracking-tight text-slate-100">
              {streak}
            </span>
            <span className="text-sm font-medium text-slate-300">
              {streak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            {playedToday ? "Your lamp is glowing — today's game is done." : "Light today's lamp"}
          </p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label="Last 7 days">
        {week.map((day) => (
          <li key={day.day} className="flex flex-col items-center gap-1">
            <span
              aria-hidden="true"
              className="text-[10px] font-medium uppercase text-slate-500"
            >
              {day.weekday}
            </span>
            <span
              aria-hidden="true"
              title={day.day}
              className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                day.played
                  ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                  : 'border-slate-800 bg-slate-900 text-slate-600'
              } ${
                day.isToday ? 'ring-2 ring-teal-400/50 ring-offset-2 ring-offset-slate-950' : ''
              }`}
            >
              {day.played ? '✓' : day.dayNumber}
            </span>
            <span className="sr-only">
              {day.day}: {day.played ? 'game played' : 'no game'}
              {day.isToday ? ', today' : ''}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [assessment, setAssessment] = useState(null)
  const [sessions, setSessions] = useState([])
  const [mood, setMood] = useState(() => loadTodayMood())
  const [guide, setGuide] = useState(() => loadGuide())
  const [error, setError] = useState('')
  const guideRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    const headers = { Authorization: `Bearer ${getToken()}` }

    async function loadHome() {
      try {
        const [meData, assessmentData, sessionData] = await Promise.all([
          api('/api/me', { headers }),
          api('/api/assessments?type=before', { headers }),
          api('/api/game-sessions', { headers }),
        ])
        if (cancelled) return

        if (!assessmentData.assessment) {
          navigate('/choose-skill', { replace: true })
          return
        }

        setUser(meData.user)
        setAssessment(assessmentData.assessment)
        setSessions(filterCurrentSessions(sessionData.sessions))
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

  const openSessionRequest = location.state?.openTodaySession

  useEffect(() => {
    if (!openSessionRequest || !user || !assessment) return
    startGuidedSession()
    navigate('/home', { replace: true, state: null })
  }, [openSessionRequest, user, assessment, navigate])

  const today = localToday()
  const week = streakWeek(sessions, today)
  const playedToday = Boolean(week[week.length - 1]?.played)
  const streak = currentStreak(sessions, today)
  const activeGuide = guide.day === today ? guide : { ...loadGuide(today) }

  const mainGame = assessment ? mainGameFor(assessment.skill) : null
  const extraSkillGames =
    assessment && mainGame
      ? skillGamesFor(assessment.skill).filter((game) => game.id !== mainGame.id)
      : []
  const otherGames = assessment ? otherGamesFor(assessment.skill) : []
  const todayGame = assessment ? todayGameFor(assessment.skill, mood) : null
  const todaySession =
    todayGame && sessions ? todaySessionForGame(sessions, todayGame.id, today) : null
  const previousSession =
    todayGame && todaySession
      ? previousSessionForGame(sessions, todayGame.id, todaySession)
      : null
  const currentStep = guideStep({ mood, guide: activeGuide, todaySession })
  const summary = todaySession ? scoreSummary(todaySession, previousSession) : null
  const tip = todayGame ? tipForGame(todayGame.id, todayGame.skill) : ''
  const mission = todayGame ? missionForSkill(todayGame.skill) : ''
  const points = totalPoints(sessions)

  function updateGuide(patch) {
    const day = localToday()
    setGuide((current) => {
      const base = current.day === day ? current : loadGuide(day)
      const next = { ...base, ...patch, day }
      saveGuide(next, day)
      return next
    })
  }

  function chooseMood(option) {
    setMood(option)
    saveTodayMood(option)
    const day = localToday()
    setGuide((current) => {
      const base = current.day === day ? current : loadGuide(day)
      const next = { ...base, day }
      saveGuide(next, day)
      return next
    })
  }

  function handleBreathingDone(completed) {
    updateGuide({ breathingDone: true, breathingSkipped: !completed })
  }

  function handleReflectionSaved(option) {
    if (todaySession) {
      setSessions((current) =>
        current.map((session) =>
          session.id === todaySession.id ? { ...session, mood: option } : session,
        ),
      )
    }
    updateGuide({ reflectionDone: true })
  }

  function finishSession() {
    updateGuide({ done: true })
  }

  function startGuidedSession() {
    const target = guideRef.current
    if (!target) return
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    target.focus({ preventScroll: true })
  }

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
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-400">Signed in as @{user.username}</p>
                  <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                    Welcome, {user.name}
                  </h1>
                </div>
                <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2 text-right">
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
                    Points
                  </p>
                  <p className="text-2xl font-semibold text-teal-300">{points}</p>
                  <p className="text-xs text-slate-500">{POINTS_PER_GAME} per game</p>
                </div>
              </div>

              {!playedToday && (
                <section
                  className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4"
                  aria-label="Today's session reminder"
                >
                  <p className="text-sm font-semibold text-amber-100">
                    {"Today's session is not done yet"}
                  </p>
                  <button
                    type="button"
                    onClick={startGuidedSession}
                    className="shrink-0 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                  >
                    Start
                  </button>
                </section>
              )}

              <StreakCard streak={streak} week={week} playedToday={playedToday} />

              <section
                ref={guideRef}
                tabIndex={-1}
                className="mt-6 scroll-mt-6 rounded-2xl border border-teal-500/30 bg-teal-500/10 p-5 focus:outline-none"
              >
                <ProgressSteps currentStep={currentStep} done={activeGuide.done} />

                <div className="mt-5">
                  {currentStep === 1 && (
                    <div>
                      <h2 className="text-2xl font-semibold text-teal-100">
                        How are you feeling right now?
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-slate-300">
                        Pick your mood to shape today&apos;s session.
                      </p>
                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {MOODS.map((option) => {
                          const active = mood === option
                          return (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={active}
                              onClick={() => chooseMood(option)}
                              className={
                                active
                                  ? 'rounded-xl border border-teal-400 bg-teal-500/15 px-3 py-2.5 text-sm font-semibold text-teal-200'
                                  : 'rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900'
                              }
                            >
                              {option}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-2xl font-semibold text-teal-100">
                          Take 30 seconds to breathe
                        </h2>
                        {mood === 'Frustrated' && (
                          <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                            Suggested for Frustrated
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-6 text-slate-300">
                        {mood === 'Frustrated'
                          ? 'You feel frustrated, so a slow 30-second breathing pause is suggested before your game.'
                          : 'A short 30-second breathing pause can help you settle before you play.'}{' '}
                        You can skip it if you prefer.
                      </p>
                      <BreathingPause
                        key={`guided-breathing-${mood}`}
                        seconds={30}
                        lockDuration
                        eyebrow="Breathing pause"
                        hint="Breathe comfortably. Skip if you prefer — your game is next."
                        onDone={handleBreathingDone}
                      />
                    </div>
                  )}

                  {currentStep === 3 && todayGame && (
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-semibold text-teal-100">
                          {todayGame.name}
                        </h2>
                        <span className="rounded-full border border-slate-700 bg-slate-950/50 px-2.5 py-0.5 text-xs text-slate-300">
                          Suggested for {mood}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-300">
                        {todayGame.reason}
                      </p>
                      <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                        Skill: {todayGame.skill}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(todayGame.to)}
                        className="mt-4 w-full rounded-xl bg-teal-500 px-4 py-3.5 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
                      >
                        Play {todayGame.name}
                      </button>
                      <p className="mt-2 text-xs leading-5 text-slate-400">
                        Finish the game, answer the quick reflection, then come back here for
                        your summary.
                      </p>
                    </div>
                  )}

                  {currentStep === 4 && todayGame && (
                    <div>
                      <h2 className="text-2xl font-semibold text-teal-100">Quick reflection</h2>
                      <p className="mt-1 text-sm leading-6 text-slate-300">
                        You played {todayGame.name}. Check in with how you feel now.
                      </p>
                      <ReflectionQuestion
                        sessionId={todaySession?.id}
                        onSaved={handleReflectionSaved}
                      />
                      <button
                        type="button"
                        onClick={() => updateGuide({ reflectionDone: true })}
                        className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                      >
                        Continue to summary
                      </button>
                    </div>
                  )}

                  {currentStep === 5 && todayGame && todaySession && summary && (
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-2xl font-semibold text-teal-100">
                            Today&apos;s summary
                          </h2>
                          <p className="mt-1 text-sm text-slate-300">
                            {todayGame.name} · {todayGame.skill}
                          </p>
                        </div>
                        {activeGuide.done && (
                          <span className="rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-200">
                            Completed
                          </span>
                        )}
                      </div>

                      {activeGuide.done && (
                        <p
                          role="status"
                          className="mt-3 rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 text-sm text-teal-200"
                        >
                          Session complete. Nice work showing up today.
                        </p>
                      )}

                      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
                          Today&apos;s score vs last time
                        </p>
                        <div className="mt-1 flex items-baseline gap-3">
                          <p className="text-2xl font-semibold text-teal-200">
                            {summary.today}%
                          </p>
                          {summary.previous !== null && (
                            <p className="text-xs text-slate-400">
                              Last time: {summary.previous}%
                            </p>
                          )}
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-200">
                          {summary.message}
                        </p>
                      </div>

                      <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
                          One tip
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate-200">{tip}</p>
                      </div>

                      <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                        <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500">
                          Real-life mission for {todayGame.skill}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-slate-200">{mission}</p>
                      </div>

                      <button
                        type="button"
                        disabled={activeGuide.done}
                        onClick={finishSession}
                        className="mt-4 w-full rounded-xl bg-teal-500 px-4 py-3.5 text-lg font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-default disabled:opacity-70"
                      >
                        {activeGuide.done ? 'Done ✓' : 'Done'}
                      </button>
                    </div>
                  )}
                </div>
              </section>

              <RemindersCard streak={streak} onOpenSession={startGuidedSession} />

              <section className="mt-8 border-t border-slate-800 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-slate-300">
                    Play any game
                  </h2>
                  <span className="text-xs text-slate-500">
                    Chosen skill: {assessment.skill}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Want something else? These are always available.
                </p>

                <button
                  type="button"
                  onClick={() => navigate(mainGame.to)}
                  className="mt-4 w-full rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-4 text-lg font-semibold text-teal-200 transition hover:border-teal-400 hover:bg-teal-500/20"
                >
                  {mainGame.label}
                </button>

                {extraSkillGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => navigate(game.to)}
                    className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-4 text-lg font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                  >
                    {game.label}
                  </button>
                ))}

                {otherGames.map((game) => (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => navigate(game.to)}
                    className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-4 text-lg font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                  >
                    {game.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => navigate('/breathing')}
                  className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-4 text-lg font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
                >
                  Breathing
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="mt-3 w-full rounded-xl border border-slate-700 px-4 py-3 text-base font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
                >
                  View dashboard (streaks &amp; badges)
                </button>
              </section>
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
