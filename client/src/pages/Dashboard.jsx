import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import AppHeader from '../components/AppHeader'
import {
  POINTS_PER_GAME,
  badges,
  currentStreak,
  formatDay,
  gameComparison,
  labelGame,
  summary,
  totalPoints,
} from '../dashboardLogic'
import { filterCurrentSessions } from '../gamesList'
import { sampleData } from '../sampleData'

const QUESTION_LABELS = {
  focus: 'Focus',
  calmness: 'Calmness',
  patience: 'Patience',
  emotionalAwareness: 'Emotional awareness',
  confidence: 'Confidence',
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes ? `${minutes}m ${seconds}s` : `${seconds}s`
}

function Dashboard() {
  const navigate = useNavigate()
  const [sessions, setSessions] = useState(null)
  const [before, setBefore] = useState(null)
  const [after, setAfter] = useState(null)
  const [error, setError] = useState('')
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    let cancelled = false
    const headers = { Authorization: `Bearer ${getToken()}` }

    async function loadDashboard() {
      try {
        const [sessionData, beforeData, afterData] = await Promise.all([
          api('/api/game-sessions', { headers }),
          api('/api/assessments?type=before', { headers }),
          api('/api/assessments?type=after', { headers }),
        ])
        if (cancelled) return

        setSessions(filterCurrentSessions(sessionData.sessions))
        setBefore(beforeData.assessment)
        setAfter(afterData.assessment)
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

    loadDashboard()
    return () => {
      cancelled = true
    }
  }, [navigate])

  const sample = demo ? sampleData() : null
  const activeSessions = demo ? filterCurrentSessions(sample.sessions) : sessions
  const activeBefore = demo ? sample.before : before
  const activeAfter = demo ? sample.after : after

  const streak = activeSessions ? currentStreak(activeSessions) : 0
  const stats = activeSessions ? summary(activeSessions) : null
  const badgeList = activeSessions ? badges(activeSessions, activeAfter) : []
  const comparisons = activeSessions ? gameComparison(activeSessions) : []

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl sm:p-8">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
            Your dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Progress &amp; badges
          </h1>

          {demo && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-200"
            >
              Sample data — demo view only. Nothing on this screen is saved to
              your account.
            </p>
          )}

          {(sessions || demo) && (
            <button
              type="button"
              onClick={() => setDemo(!demo)}
              className="mt-4 w-full rounded-xl border border-dashed border-slate-600 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-slate-400 hover:text-slate-100"
            >
              {demo ? 'Exit sample data' : 'View sample data (demo)'}
            </button>
          )}

          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-300">
              {error}
            </p>
          ) : !activeSessions ? (
            <p className="mt-4 text-sm text-slate-400">Loading your dashboard...</p>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-4">
                  <p className="text-xs uppercase tracking-widest text-teal-400">Streak</p>
                  <p className="mt-1 text-3xl font-semibold text-teal-200">
                    {streak} {streak === 1 ? 'day' : 'days'}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-400">Games</p>
                  <p className="mt-1 text-3xl font-semibold text-slate-100">{stats.total}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-400">Avg accuracy</p>
                  <p className="mt-1 text-3xl font-semibold text-slate-100">
                    {Math.round(stats.avgAccuracy)}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-400">Best level</p>
                  <p className="mt-1 text-3xl font-semibold text-slate-100">{stats.bestLevel}</p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-400">Points</p>
                  <p className="mt-1 text-3xl font-semibold text-teal-300">
                    {totalPoints(activeSessions)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {POINTS_PER_GAME} points per finished game
                  </p>
                </div>
              </div>

              <h2 className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
                Badges
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {badgeList.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-4 ${
                      badge.earned
                        ? 'border-teal-500/40 bg-teal-500/10'
                        : 'border-slate-800 bg-slate-950/60 opacity-60'
                    }`}
                  >
                    <p className="text-lg">{badge.earned ? '🏅' : '🔒'}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-100">{badge.label}</p>
                    <p className="text-xs text-slate-400">{badge.hint}</p>
                  </div>
                ))}
              </div>

              <h2 className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
                First vs latest per game
              </h2>
              {comparisons.length === 0 ? (
                <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                  No games yet — play one to see your trend.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {comparisons.map((cmp) => (
                    <div
                      key={cmp.game}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-100">
                          {labelGame(cmp.game)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {cmp.count} {cmp.count === 1 ? 'game' : 'games'}
                        </p>
                      </div>
                      <div className="mt-2 flex gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-4 rounded bg-slate-600" /> first
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-4 rounded bg-teal-500" /> latest
                        </span>
                      </div>

                      {[
                        {
                          label: 'Accuracy',
                          first: cmp.first.accuracy,
                          latest: cmp.latest.accuracy,
                          scale: 100,
                          format: (value) => `${Math.round(value)}%`,
                        },
                        {
                          label: 'Level',
                          first: cmp.first.bestLevel,
                          latest: cmp.latest.bestLevel,
                          scale: Math.max(3, cmp.first.bestLevel, cmp.latest.bestLevel),
                          format: (value) => String(value),
                        },
                        {
                          label: 'Time',
                          first: cmp.first.durationSec,
                          latest: cmp.latest.durationSec,
                          scale: Math.max(cmp.first.durationSec, cmp.latest.durationSec, 1),
                          format: formatDuration,
                        },
                      ].map((metric) => (
                        <div key={metric.label} className="mt-3">
                          <p className="text-xs uppercase tracking-widest text-slate-400">
                            {metric.label}
                          </p>
                          {[
                            { tag: 'first', value: metric.first, bar: 'bg-slate-600' },
                            { tag: 'latest', value: metric.latest, bar: 'bg-teal-500' },
                          ].map((row) => (
                            <div key={row.tag} className="mt-1 flex items-center gap-2 text-xs">
                              <span className="w-10 shrink-0 text-slate-500">{row.tag}</span>
                              <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-800">
                                <span
                                  className={`block h-3 rounded-full ${row.bar}`}
                                  style={{
                                    width: `${Math.max(4, (row.value / metric.scale) * 100)}%`,
                                  }}
                                />
                              </span>
                              <span className="w-16 shrink-0 text-right text-slate-300">
                                {metric.format(row.value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {!demo && sessions && !after && (
                <div className="mt-8 rounded-xl border border-teal-500/30 bg-teal-500/10 p-4">
                  <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
                    After test
                  </p>
                  {sessions.length >= 3 ? (
                    <>
                      <p className="mt-2 text-sm text-slate-300">
                        You have played {sessions.length} games — answer the same 5
                        questions again to see your progress.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/after-test')}
                        className="mt-3 w-full rounded-xl bg-teal-500 px-4 py-3 text-base font-semibold text-slate-950 transition hover:bg-teal-400"
                      >
                        Take the after test
                      </button>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-300">
                      Play {3 - sessions.length} more{' '}
                      {3 - sessions.length === 1 ? 'game' : 'games'} to unlock the
                      after test.
                    </p>
                  )}
                </div>
              )}

              <h2 className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
                Before vs after
              </h2>
              {activeAfter ? (
                <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  {Object.entries(QUESTION_LABELS).map(([key, label]) => {
                    const beforeValue = activeBefore?.answers?.[key]
                    const afterValue = activeAfter.answers[key]
                    const delta = beforeValue ? afterValue - beforeValue : 0

                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between border-b border-slate-800 py-2 text-sm last:border-b-0"
                      >
                        <span className="text-slate-300">{label}</span>
                        <span className="text-slate-400">
                          {beforeValue ?? '–'} → {afterValue}
                          {delta > 0 && <span className="ml-2 text-teal-400">+{delta}</span>}
                          {delta < 0 && <span className="ml-2 text-amber-400">{delta}</span>}
                        </span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                  {activeBefore
                    ? 'The after test will appear here once you take it.'
                    : 'No assessments yet.'}
                </p>
              )}

              <h2 className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-teal-400">
                Recent games
              </h2>
              {stats.total === 0 ? (
                <p className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                  No games yet — play one to start your streak.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {activeSessions.slice(0, 5).map((session) => (
                    <li
                      key={session.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-100">
                          {labelGame(session.game)}
                        </span>
                        <span className="text-slate-400">
                          {formatDay(session.created_at)}
                        </span>
                      </div>
                      <div className="mt-1 text-slate-400">
                        {Math.round(session.accuracy)}% accuracy · level{' '}
                        {session.best_level} · {formatDuration(session.duration_sec)} ·{' '}
                        {session.pauses} {session.pauses === 1 ? 'pause' : 'pauses'} · +
                        {POINTS_PER_GAME} pts
                      </div>
                      {session.mood && (
                        <p className="mt-1 text-xs text-teal-300">
                          Felt {session.mood.toLowerCase()}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={() => navigate('/home')}
                className="mt-8 w-full rounded-xl border border-slate-700 px-4 py-4 text-lg font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-950"
              >
                Back to home
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default Dashboard
