import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import {
  MOODS,
  breathingHandoff,
  isDailyChallengeDone,
  loadTodayMood,
  localToday,
  saveTodayMood,
  todayGameFor,
} from '../dailyChallenge'
import { POINTS_PER_GAME, totalPoints } from '../dashboardLogic'
import { mainGameFor, otherGamesFor, skillGamesFor } from '../gamesList'

function Home() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [assessment, setAssessment] = useState(null)
  const [sessions, setSessions] = useState([])
  const [mood, setMood] = useState(() => loadTodayMood())
  const [error, setError] = useState('')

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
        setSessions(sessionData.sessions ?? [])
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

  const mainGame = assessment ? mainGameFor(assessment.skill) : null
  const extraSkillGames =
    assessment && mainGame
      ? skillGamesFor(assessment.skill).filter((game) => game.id !== mainGame.id)
      : []
  const otherGames = assessment ? otherGamesFor(assessment.skill) : []
  const todayGame = assessment ? todayGameFor(assessment.skill, mood) : null
  const dailyDone = todayGame
    ? isDailyChallengeDone(sessions, todayGame.id, localToday())
    : false
  const points = totalPoints(sessions)

  function chooseMood(option) {
    setMood(option)
    saveTodayMood(option)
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

              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Mood check
                </p>
                <p className="mt-1 text-sm text-slate-300">How are you feeling right now?</p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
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

              <section className="mt-4 rounded-xl border border-teal-500/30 bg-teal-500/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                    Today&apos;s game
                  </p>
                  <span className="whitespace-nowrap rounded-full border border-slate-700 bg-slate-950/50 px-2.5 py-0.5 text-xs text-slate-300">
                    Daily challenge
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-teal-100">{todayGame.name}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-300">{todayGame.reason}</p>
                <p
                  className={`mt-3 text-sm font-semibold ${
                    dailyDone ? 'text-teal-300' : 'text-amber-200'
                  }`}
                >
                  {dailyDone
                    ? "Today's challenge complete ✓"
                    : "Today's challenge: play this game today."}
                </p>
                {mood === 'Frustrated' ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/breathing', { state: breathingHandoff(todayGame) })
                      }
                      className="mt-4 w-full rounded-xl bg-teal-500 px-4 py-3.5 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
                    >
                      Breathe first
                    </button>
                    <Link
                      to={todayGame.to}
                      className="mt-3 block text-center text-sm font-semibold text-slate-300 underline underline-offset-4 transition hover:text-teal-200"
                    >
                      Skip and play
                    </Link>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(todayGame.to)}
                    className="mt-4 w-full rounded-xl bg-teal-500 px-4 py-3.5 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
                  >
                    Play {todayGame.name}
                  </button>
                )}
              </section>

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
                onClick={() => navigate(mainGame.to)}
                className="mt-6 w-full rounded-xl bg-teal-500 px-4 py-4 text-lg font-semibold text-slate-950 transition hover:bg-teal-400"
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
