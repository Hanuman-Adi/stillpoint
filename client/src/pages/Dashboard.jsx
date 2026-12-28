import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import { AreaBand, CornerAccent, FloatingShapes } from '../components/Accents'
import AppHeader from '../components/AppHeader'
import PixelBadge from '../components/PixelBadge'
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

function Dashboard() {
  const navigate = useNavigate()
  const { t } = useLanguage()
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
    <main className="min-h-dvh px-4 pb-10 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <section className="np-card tc-page-enter relative mt-3 p-4 sm:p-6">
          <AreaBand variant="points" />
          <CornerAccent variant="points" />
          <p className="text-sm font-semibold text-[var(--tc-plum)]">{t('dash.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{t('dash.title')}</h1>

          {demo && (
            <p role="status" className="np-inset mt-4 px-4 py-3 text-sm font-semibold">
              {t('dash.demoNotice')}
            </p>
          )}

          {(sessions || demo) && (
            <button
              type="button"
              onClick={() => setDemo(!demo)}
              className="np-btn mt-4 w-full px-4 py-2 text-sm"
            >
              {demo ? t('dash.exitDemo') : t('dash.viewDemo')}
            </button>
          )}

          {error ? (
            <p role="alert" className="mt-4 text-sm text-[#8B2E2E]">
              {error}
            </p>
          ) : !activeSessions ? (
            <p className="mt-4 text-sm text-[var(--tc-muted)]">{t('dash.loading')}</p>
          ) : (
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
              <div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="np-inset relative p-4">
                    <CornerAccent variant="points" className="!right-1 !top-1 h-10 w-10" />
                    <p className="text-xs font-medium text-[var(--tc-plum)]">{t('dash.streak')}</p>
                    <p className="mt-1 text-3xl font-semibold">
                      {streak} {streak === 1 ? t('common.day') : t('common.days')}
                    </p>
                  </div>
                  <div className="np-inset p-4">
                    <p className="text-xs font-medium text-[var(--tc-muted)]">{t('dash.games')}</p>
                    <p className="mt-1 text-3xl font-semibold">{stats.total}</p>
                  </div>
                  <div className="np-inset p-4">
                    <p className="text-xs font-medium text-[var(--tc-muted)]">{t('dash.avgAccuracy')}</p>
                    <p className="mt-1 text-3xl font-semibold">
                      {Math.round(stats.avgAccuracy)}%
                    </p>
                  </div>
                  <div className="np-inset p-4">
                    <p className="text-xs font-medium text-[var(--tc-muted)]">{t('dash.bestLevel')}</p>
                    <p className="mt-1 text-3xl font-semibold">{stats.bestLevel}</p>
                  </div>
                  <div className="np-inset relative col-span-2 p-4">
                    <CornerAccent variant="points" />
                    <p className="text-xs font-medium text-[var(--tc-muted)]">{t('dash.points')}</p>
                    <p className="mt-1 text-3xl font-semibold text-[var(--tc-plum)]">
                      {totalPoints(activeSessions)}
                    </p>
                    <p className="mt-1 text-xs text-[var(--tc-faint)]">
                      {t('dash.pointsPerGame', { count: POINTS_PER_GAME })}
                    </p>
                  </div>
                </div>

                {!demo && sessions && !after && (
                  <div className="np-inset mt-6 p-4">
                    <p className="text-sm font-semibold">{t('dash.after.title')}</p>
                    {sessions.length >= 3 ? (
                      <>
                        <p className="mt-2 text-sm text-[var(--tc-muted)]">
                          {t('dash.after.ready', { count: sessions.length })}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('/after-test')}
                          className="np-btn np-btn-primary mt-3 w-full px-4 py-3 text-base"
                        >
                          {t('dash.after.take')}
                        </button>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-[var(--tc-muted)]">
                        {t(
                          3 - sessions.length === 1
                            ? 'dash.after.remaining.one'
                            : 'dash.after.remaining.many',
                          { count: 3 - sessions.length },
                        )}
                      </p>
                    )}
                  </div>
                )}

                <h2 className="mt-8 text-base font-semibold">{t('dash.beforeAfter')}</h2>
                {activeAfter ? (
                  <div className="np-inset mt-3 p-4">
                    {Object.entries(QUESTION_LABELS).map(([key, labelKey]) => {
                      const beforeValue = activeBefore?.answers?.[key]
                      const afterValue = activeAfter.answers[key]
                      const delta = beforeValue ? afterValue - beforeValue : 0

                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between border-b border-[var(--tc-border)] py-2 text-sm last:border-b-0"
                        >
                          <span className="text-[var(--tc-muted)]">{t(labelKey)}</span>
                          <span className="text-[var(--tc-muted)]">
                            {beforeValue ?? '–'} → {afterValue}
                            {delta > 0 && <span className="ml-2 text-[var(--tc-plum)]">+{delta}</span>}
                            {delta < 0 && <span className="ml-2 text-[#8B2E2E]">{delta}</span>}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="np-inset mt-3 p-4 text-sm text-[var(--tc-muted)]">
                    {activeBefore ? t('dash.afterPending') : t('dash.noAssessments')}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="np-btn mt-8 w-full px-4 py-4 text-lg"
                >
                  {t('dash.backHome')}
                </button>
              </div>

              <div>
                <h2 className="text-base font-semibold">{t('dash.badges')}</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {badgeList.map((badge) => (
                    <div
                      key={badge.id}
                      className={`np-inset p-4 ${badge.earned ? '' : 'opacity-65'}`}
                    >
                      <PixelBadge earned={badge.earned} />
                      <p className="mt-1 text-sm font-semibold">{t(badge.label)}</p>
                      <p className="text-xs text-[var(--tc-muted)]">{t(badge.hint)}</p>
                    </div>
                  ))}
                </div>

                <details className="np-inset mt-6 p-4">
                  <summary className="cursor-pointer list-none text-base font-semibold text-[#2F3033]">
                    {t('dash.comparison')} ▾
                  </summary>
                {comparisons.length === 0 ? (
                  <p className="mt-3 text-sm text-[var(--tc-muted)]">
                    {t('dash.noGamesTrend')}
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {comparisons.map((cmp) => (
                      <div key={cmp.game} className="np-inset p-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold">{labelGame(cmp.game)}</p>
                          <p className="text-xs text-[var(--tc-muted)]">
                            {cmp.count} {cmp.count === 1 ? t('common.game') : t('common.games')}
                          </p>
                        </div>
                        <div className="mt-2 flex gap-4 text-xs text-[var(--tc-muted)]">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-4 rounded bg-[#75777C]" /> {t('dash.first')}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="h-2 w-4 rounded bg-[var(--tc-plum)]" /> {t('dash.latest')}
                          </span>
                        </div>

                        {[
                          {
                            label: t('dash.metric.accuracy'),
                            first: cmp.first.accuracy,
                            latest: cmp.latest.accuracy,
                            scale: 100,
                            format: (value) => `${Math.round(value)}%`,
                          },
                          {
                            label: t('dash.metric.level'),
                            first: cmp.first.bestLevel,
                            latest: cmp.latest.bestLevel,
                            scale: Math.max(3, cmp.first.bestLevel, cmp.latest.bestLevel),
                            format: (value) => String(value),
                          },
                          {
                            label: t('dash.metric.time'),
                            first: cmp.first.durationSec,
                            latest: cmp.latest.durationSec,
                            scale: Math.max(cmp.first.durationSec, cmp.latest.durationSec, 1),
                            format: formatDuration,
                          },
                        ].map((metric) => (
                          <div key={metric.label} className="mt-3">
                            <p className="text-xs font-medium text-[var(--tc-muted)]">{metric.label}</p>
                            {[
                              { tag: 'first', value: metric.first, bar: 'bg-[#75777C]' },
                              { tag: 'latest', value: metric.latest, bar: 'bg-[var(--tc-plum)]' },
                            ].map((row) => (
                              <div key={row.tag} className="mt-1 flex items-center gap-2 text-xs">
                                <span className="w-14 shrink-0 text-[var(--tc-faint)]">
                                  {t(`dash.${row.tag}`)}
                                </span>
                                <span className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--tc-pale-sage)]">
                                  <span
                                    className={`np-smooth-fill block h-3 rounded-full ${row.bar}`}
                                    style={{
                                      width: `${Math.max(4, (row.value / metric.scale) * 100)}%`,
                                    }}
                                  />
                                </span>
                                <span className="w-16 shrink-0 text-right text-[var(--tc-muted)]">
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
                </details>

                <h2 className="mt-6 text-base font-semibold">{t('dash.recent')}</h2>
                {stats.total === 0 ? (
                  <p className="np-inset mt-3 p-4 text-sm text-[var(--tc-muted)]">{t('dash.noGames')}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {activeSessions.slice(0, 5).map((session) => (
                      <li key={session.id} className="np-inset px-4 py-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{labelGame(session.game)}</span>
                          <span className="text-[var(--tc-muted)]">{formatDay(session.created_at)}</span>
                        </div>
                        <div className="mt-1 text-[var(--tc-muted)]">
                          {t('dash.accuracyLine', {
                            accuracy: Math.round(session.accuracy),
                            level: session.best_level,
                            duration: formatDuration(session.duration_sec),
                            pauses:
                              session.pauses === 1
                                ? t('common.pause')
                                : t('common.pausesLower'),
                            points: POINTS_PER_GAME,
                          })}
                        </div>
                        {session.mood && (
                          <p className="mt-1 text-xs text-[var(--tc-plum)]">
                            {t('dash.felt', { mood: t(`mood.${session.mood}`).toLowerCase() })}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default Dashboard
