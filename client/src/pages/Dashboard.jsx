import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import MoodDisplay from '../components/MoodDisplay'
import PixelBadge from '../components/PixelBadge'
import ProgressGraph from '../components/ProgressGraph'
import BeforeAfterBars from '../components/BeforeAfterBars'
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
import { GAMES, filterCurrentSessions } from '../gamesList'
import { useLanguage } from '../LanguageContext'
import { sampleData } from '../sampleData'

const QUESTION_LABELS = {
  focus: 'assessment.focus.label',
  calmness: 'assessment.calmness.label',
  patience: 'assessment.patience.label',
  emotionalAwareness: 'assessment.emotionalAwareness.label',
  confidence: 'assessment.confidence.label',
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return minutes ? `${minutes}m ${seconds}s` : `${seconds}s`
}

function avgRating(answers) {
  if (!answers) return null
  const values = Object.values(answers).filter((v) => typeof v === 'number')
  if (values.length === 0) return null
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
}

function Dashboard() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [sessions, setSessions] = useState(null)
  const [before, setBefore] = useState(null)
  const [after, setAfter] = useState(null)
  const [error, setError] = useState('')
  const [demo, setDemo] = useState(false)
  const [openGames, setOpenGames] = useState({})
  const [selectedGame, setSelectedGame] = useState(GAMES[0].id)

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

  function toggleGame(gameId) {
    setOpenGames((prev) => ({ ...prev, [gameId]: !prev[gameId] }))
  }

  const sample = demo ? sampleData() : null
  const activeSessions = demo ? filterCurrentSessions(sample.sessions) : sessions
  const activeBefore = demo ? sample.before : before
  const activeAfter = demo ? sample.after : after

  const streak = activeSessions ? currentStreak(activeSessions) : 0
  const stats = activeSessions ? summary(activeSessions) : null
  const badgeList = activeSessions ? badges(activeSessions, activeAfter) : []
  const comparisons = activeSessions ? gameComparison(activeSessions) : []
  const gamesCount = stats?.total ?? 0
  const beforeAvg = avgRating(activeBefore?.answers)
  const afterAvg = avgRating(activeAfter?.answers)
  const avgDelta =
    beforeAvg !== null && afterAvg !== null
      ? Math.round((afterAvg - beforeAvg) * 10) / 10
      : null

  return (
    <main className="min-h-dvh px-4 pb-12 pt-1 text-[#30283D] sm:px-6">
      <div className="mx-auto w-full max-w-[1140px]">

        <div className="tc-page-enter mt-5 space-y-5">
          {/* Compact Page Heading */}
          <div className="flex flex-wrap items-end justify-between gap-2 px-1">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5B32C9]">
                {t('dash.eyebrow')}
              </p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#30283D] sm:text-3xl">
                Your progress, made visible
              </h1>
              <p className="mt-0.5 text-sm text-[#746F80]">
                See how your skills have changed since you started.
              </p>
            </div>
            {demo && (
              <span className="rounded-full border border-[#F2C5A8] bg-[#FFF2E9] px-3 py-1 text-xs font-bold text-[#B77D5F]">
                DEMO ONLY
              </span>
            )}
          </div>

          {error ? (
            <p role="alert" className="rounded-2xl border border-[#F2C1B8] bg-[#FFF2E9] px-4 py-3 text-sm text-[#8A3122]">
              {error}
            </p>
          ) : !activeSessions ? (
            <p className="px-1 text-sm text-[#746F80]">{t('dash.loading')}</p>
          ) : (
            <>
              {/* 1. BEFORE vs AFTER — First & Most Important Section */}
              <section
                aria-label="Before vs After"
                className="rounded-[24px] border border-[#E4D9FC]/80 bg-[#FFFDF9] p-5 sm:p-6"
                style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)' }}
              >
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* BEFORE panel */}
                  <div className="rounded-[20px] bg-[#F0EAFE] p-4 sm:p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#5B32C9]">
                      BEFORE — Your starting point
                    </p>
                    {activeBefore ? (
                      <>
                        <div className="mt-2 flex items-baseline gap-2.5">
                          <span className="text-3xl font-bold text-[#3A2382]">
                            {beforeAvg ?? '–'}<span className="text-base font-medium text-[#746F80]"> / 5</span>
                          </span>
                          <span className="text-xs font-medium text-[#746F80]">
                            {t(`skill.${activeBefore.skill}`)}
                          </span>
                        </div>
                        {activeBefore.created_at && (
                          <p className="mt-1 text-xs text-[#746F80]">
                            {formatDay(activeBefore.created_at)}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-[#746F80]">{t('dash.noAssessments')}</p>
                    )}
                  </div>

                  {/* AFTER panel */}
                  {activeAfter ? (
                    <div className="rounded-[20px] bg-[#EEF3E9] p-4 sm:p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#3F7A52]">
                        AFTER — Your latest result
                      </p>
                      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                        <span className="text-3xl font-bold text-[#3F5C47]">
                          {afterAvg ?? '–'}<span className="text-base font-medium text-[#3F7A52]"> / 5</span>
                        </span>
                        {avgDelta !== null && (
                          <span className="rounded-full bg-[#FFFDF9] px-2.5 py-0.5 text-xs font-bold text-[#30283D] shadow-sm">
                            {avgDelta > 0
                              ? `Improved by +${avgDelta}`
                              : avgDelta < 0
                                ? `Change ${avgDelta}`
                                : 'Same as baseline'}
                          </span>
                        )}
                      </div>
                      {activeAfter.created_at && (
                        <p className="mt-1 text-xs text-[#3F7A52]">
                          {formatDay(activeAfter.created_at)}
                        </p>
                      )}
                    </div>
                  ) : gamesCount >= 3 && !demo ? (
                    <div className="flex flex-col justify-between rounded-[20px] bg-[#EEF3E9] p-4 sm:p-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#3F7A52]">
                          AFTER — Ready to unlock
                        </p>
                        <p className="mt-1.5 text-sm text-[#30283D]">
                          {t('dash.after.ready', { count: gamesCount })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/after-test')}
                        className="np-btn np-btn-primary mt-3 w-full px-4 py-2.5 text-sm font-bold"
                      >
                        {t('dash.after.take')}
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-[20px] border border-dashed border-[#E4D9FC] bg-[#F8F5FC] p-4 sm:p-5">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#746F80]">
                        <span aria-hidden="true">🔒</span> AFTER — Locked
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[#30283D]">
                        Complete 3 games to unlock your progress comparison.
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#5B32C9]">
                        {Math.min(gamesCount, 3)} of 3 games completed
                      </p>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE4F3]">
                        <div
                          className="h-full rounded-full bg-[#5B32C9] transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.round((gamesCount / 3) * 100))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Detailed comparable ratings when After Test exists */}
                {activeAfter && (
                  <div className="mt-4 overflow-x-auto border-t border-[#E4D9FC]/60 pt-4">
                    <BeforeAfterBars before={activeBefore} after={activeAfter} />
                  </div>
                )}
                {!activeAfter && activeBefore && (
                  <div className="mt-4 overflow-x-auto border-t border-[#E4D9FC]/60 pt-4">
                    <BeforeAfterBars before={activeBefore} after={null} />
                  </div>
                )}
              </section>

              <section
                aria-label={t('progress.dashboardTitle')}
                className="rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5"
                style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.05)' }}
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#30283D]">{t('progress.dashboardTitle')}</h2>
                    <p className="mt-0.5 text-xs text-[#746F80]">{t('progress.dashboardHint')}</p>
                  </div>
                  <label className="text-xs font-bold text-[#746F80]">
                    <span className="sr-only">{t('progress.dashboardTitle')}</span>
                    <select
                      value={selectedGame}
                      onChange={(event) => setSelectedGame(event.target.value)}
                      className="mt-1 min-h-[40px] rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] px-3 py-2 text-sm font-bold text-[#30283D]"
                    >
                      {GAMES.map((game) => (
                        <option key={game.id} value={game.id}>{t(game.label)}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className={`mt-3 tc-bg-${selectedGame}`}>
                  <ProgressGraph gameId={selectedGame} sessions={activeSessions} />
                </div>
              </section>

              {/* 2. Summary Statistics — Four Compact Cards in One Row */}
              <section aria-label="Summary statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-[20px] border border-[#F2C5A8]/60 bg-[#FFF2E9] p-4">
                  <p className="text-xs font-semibold text-[#B77D5F]">Current streak</p>
                  <p className="mt-1 text-2xl font-bold text-[#30283D] sm:text-3xl">
                    {streak} <span className="text-sm font-medium text-[#746F80]">{streak === 1 ? t('common.day') : t('common.days')}</span>
                  </p>
                </div>
                <div className="rounded-[20px] border border-[#E4D9FC] bg-[#F0EAFE] p-4">
                  <p className="text-xs font-semibold text-[#5B32C9]">Total points</p>
                  <p className="mt-1 text-2xl font-bold text-[#3A2382] sm:text-3xl">
                    {totalPoints(activeSessions)}
                  </p>
                </div>
                <div className="rounded-[20px] border border-[#9BC5C5]/50 bg-[#EAF3F4] p-4">
                  <p className="text-xs font-semibold text-[#548B91]">Games played</p>
                  <p className="mt-1 text-2xl font-bold text-[#30283D] sm:text-3xl">
                    {stats.total}
                  </p>
                </div>
                <div className="rounded-[20px] border border-[#A9C6A5]/60 bg-[#EEF3E9] p-4">
                  <p className="text-xs font-semibold text-[#3F7A52]">Average accuracy</p>
                  <p className="mt-1 text-2xl font-bold text-[#30283D] sm:text-3xl">
                    {Math.round(stats.avgAccuracy)}%
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-[#3F7A52]"
                      style={{ width: `${Math.min(100, Math.round(stats.avgAccuracy))}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* 3. Game Progress (collapsible) & 4. Badges */}
              <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
                <section
                  className="rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5"
                  style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.05)' }}
                >
                  <h2 className="text-lg font-bold text-[#30283D]">Your game progress</h2>
                  <p className="mt-0.5 text-xs text-[#746F80]">
                    Explore how your performance is changing over time.
                  </p>

                  {comparisons.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-[#F8F5FC] p-4 text-sm text-[#746F80]">
                      {t('dash.noGamesTrend')}
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {comparisons.map((cmp) => {
                        const isOpen = Boolean(openGames[cmp.game])
                        return (
                          <div key={cmp.game} className="rounded-[18px] bg-[#F8F5FC] p-3.5">
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => toggleGame(cmp.game)}
                              className="flex w-full items-center justify-between gap-2 text-left"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#30283D]">{labelGame(cmp.game)}</p>
                                <p className="text-xs text-[#746F80]">
                                  {cmp.count} {cmp.count === 1 ? t('common.game') : t('common.games')} · {Math.round(cmp.first.accuracy)}% → {Math.round(cmp.latest.accuracy)}%
                                </p>
                              </div>
                              <span
                                aria-hidden="true"
                                className={`text-sm font-bold text-[#746F80] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                              >
                                ▾
                              </span>
                            </button>

                            {isOpen && (
                              <div className="mt-3 space-y-3 border-t border-[#E4D9FC]/70 pt-3">
                                {[
                                  {
                                    label: t('dash.metric.accuracy'),
                                    first: cmp.first.accuracy,
                                    latest: cmp.latest.accuracy,
                                    scale: 100,
                                    format: (v) => `${Math.round(v)}%`,
                                  },
                                  {
                                    label: t('dash.metric.level'),
                                    first: cmp.first.bestLevel,
                                    latest: cmp.latest.bestLevel,
                                    scale: Math.max(3, cmp.first.bestLevel, cmp.latest.bestLevel),
                                    format: (v) => String(v),
                                  },
                                  {
                                    label: t('dash.metric.time'),
                                    first: cmp.first.durationSec,
                                    latest: cmp.latest.durationSec,
                                    scale: Math.max(cmp.first.durationSec, cmp.latest.durationSec, 1),
                                    format: formatDuration,
                                  },
                                ].map((metric) => (
                                  <div key={metric.label}>
                                    <p className="text-xs font-semibold text-[#746F80]">{metric.label}</p>
                                    {[
                                      { tag: 'first', value: metric.first, bar: 'bg-[#A39AAE]' },
                                      { tag: 'latest', value: metric.latest, bar: 'bg-[#5B32C9]' },
                                    ].map((row) => (
                                      <div key={row.tag} className="mt-1 flex items-center gap-2 text-xs">
                                        <span className="w-12 shrink-0 text-[#746F80]">{t(`dash.${row.tag}`)}</span>
                                        <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white">
                                          <span
                                            className={`block h-2.5 rounded-full ${row.bar}`}
                                            style={{ width: `${Math.max(4, (row.value / metric.scale) * 100)}%` }}
                                          />
                                        </span>
                                        <span className="w-14 shrink-0 text-right font-semibold text-[#30283D]">
                                          {metric.format(row.value)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>

                <section
                  className="rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5"
                  style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.05)' }}
                >
                  <h2 className="text-lg font-bold text-[#30283D]">Your achievements</h2>
                  <p className="mt-0.5 text-xs text-[#746F80]">
                    Earned badges light up as you keep showing up.
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {badgeList.map((badge) => (
                      <div
                        key={badge.id}
                        className={`rounded-[18px] p-3 text-center transition ${
                          badge.earned
                            ? 'border border-[#E4D9FC] bg-[#F0EAFE]'
                            : 'bg-[#F8F5FC] opacity-60'
                        }`}
                      >
                        <div className="flex justify-center">
                          <PixelBadge earned={badge.earned} />
                        </div>
                        <p className="mt-1.5 text-xs font-bold text-[#30283D]">{t(badge.label)}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#746F80]">{t(badge.hint)}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* 5. Recent Games — Compact Horizontal Rows */}
              <section
                className="rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5"
                style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.05)' }}
              >
                <h2 className="text-lg font-bold text-[#30283D]">Recently played</h2>
                {stats.total === 0 ? (
                  <p className="mt-3 rounded-xl bg-[#F8F5FC] p-4 text-sm text-[#746F80]">
                    {t('dash.noGames')}
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E4D9FC]/60">
                    {activeSessions.slice(0, 6).map((session) => (
                      <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                        <div className="min-w-0">
                          <span className="font-bold text-[#30283D]">{labelGame(session.game)}</span>
                          <span className="ml-2 text-xs text-[#746F80]">
                            Score: {Math.round(session.accuracy)}% · +{POINTS_PER_GAME} pts
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          {session.mood && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#F0EAFE] px-2.5 py-0.5 text-[#3A2382]">
                              <span className="font-semibold">{t('dash.felt')}</span>
                              <MoodDisplay mood={session.mood} />
                            </span>
                          )}
                          <span className="text-[#A39AAE]">{formatDay(session.created_at)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 6. Demo Sample Data Controls */}
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-dashed border-[#E4D9FC] bg-[#F8F5FC] px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#746F80]">
                  <span className="rounded-full bg-[#FFF2E9] px-2 py-0.5 font-bold text-[#B77D5F]">
                    DEMO ONLY
                  </span>
                  <span>
                    {demo ? t('dash.demoNotice') : 'Preview sample progress without affecting your saved data.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDemo(!demo)}
                  className="np-btn px-4 py-2 text-xs font-bold"
                >
                  {demo ? t('dash.exitDemo') : 'Load demo data'}
                </button>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

export default Dashboard
