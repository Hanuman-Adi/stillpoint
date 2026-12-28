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
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
          <p className="text-sm font-semibold text-[#2E7D5B]">{t('dash.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#18392B] sm:text-4xl">
            {t('dash.title')}
          </h1>

          {demo && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-[#F4B23E] bg-[#FFF7E6] px-4 py-3 text-sm font-semibold text-[#18392B]"
            >
              {t('dash.demoNotice')}
            </p>
          )}

          {(sessions || demo) && (
            <button
              type="button"
              onClick={() => setDemo(!demo)}
              className="mt-4 w-full rounded-xl border border-dashed border-[#CFE0D5] bg-white px-4 py-2 text-sm font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
            >
              {demo ? t('dash.exitDemo') : t('dash.viewDemo')}
            </button>
          )}

          {error ? (
            <p role="alert" className="mt-4 text-sm text-[#8B2E2E]">
              {error}
            </p>
          ) : !activeSessions ? (
            <p className="mt-4 text-sm text-[#5E7A6B]">{t('dash.loading')}</p>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] p-4">
                  <p className="text-xs font-medium text-[#2E7D5B]">{t('dash.streak')}</p>
                  <p className="mt-1 text-3xl font-semibold text-[#18392B]">
                    {streak} {streak === 1 ? t('common.day') : t('common.days')}
                  </p>
                </div>
                <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
                  <p className="text-xs font-medium text-[#5E7A6B]">{t('dash.games')}</p>
                  <p className="mt-1 text-3xl font-semibold text-[#18392B]">{stats.total}</p>
                </div>
                <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
                  <p className="text-xs font-medium text-[#5E7A6B]">{t('dash.avgAccuracy')}</p>
                  <p className="mt-1 text-3xl font-semibold text-[#18392B]">
                    {Math.round(stats.avgAccuracy)}%
                  </p>
                </div>
                <div className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
                  <p className="text-xs font-medium text-[#5E7A6B]">{t('dash.bestLevel')}</p>
                  <p className="mt-1 text-3xl font-semibold text-[#18392B]">{stats.bestLevel}</p>
                </div>
                <div className="col-span-2 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
                  <p className="text-xs font-medium text-[#5E7A6B]">{t('dash.points')}</p>
                  <p className="mt-1 text-3xl font-semibold text-[#2E7D5B]">
                    {totalPoints(activeSessions)}
                  </p>
                  <p className="mt-1 text-xs text-[#70897B]">
                    {t('dash.pointsPerGame', { count: POINTS_PER_GAME })}
                  </p>
                </div>
              </div>

              <h2 className="mt-8 text-base font-semibold text-[#18392B]">{t('dash.badges')}</h2>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {badgeList.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-4 ${
                      badge.earned
                        ? 'border-[#2E7D5B] bg-[#EAF3ED]'
                        : 'border-[#DCE9DF] bg-[#F8FBF8] opacity-65'
                    }`}
                  >
                    <p className="text-lg">{badge.earned ? '🏅' : '🔒'}</p>
                    <p className="mt-1 text-sm font-semibold text-[#18392B]">{t(badge.label)}</p>
                    <p className="text-xs text-[#5E7A6B]">{t(badge.hint)}</p>
                  </div>
                ))}
              </div>

              <h2 className="mt-8 text-base font-semibold text-[#18392B]">
                {t('dash.comparison')}
              </h2>
              {comparisons.length === 0 ? (
                <p className="mt-3 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4 text-sm text-[#5E7A6B]">
                  {t('dash.noGamesTrend')}
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {comparisons.map((cmp) => (
                    <div
                      key={cmp.game}
                      className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#18392B]">
                          {labelGame(cmp.game)}
                        </p>
                        <p className="text-xs text-[#5E7A6B]">
                          {cmp.count} {cmp.count === 1 ? t('common.game') : t('common.games')}
                        </p>
                      </div>
                      <div className="mt-2 flex gap-4 text-xs text-[#5E7A6B]">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-4 rounded bg-[#8AA096]" /> {t('dash.first')}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-4 rounded bg-[#2E7D5B]" /> {t('dash.latest')}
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
                          <p className="text-xs font-medium text-[#5E7A6B]">{metric.label}</p>
                          {[
                            { tag: 'first', value: metric.first, bar: 'bg-[#8AA096]' },
                            { tag: 'latest', value: metric.latest, bar: 'bg-[#2E7D5B]' },
                          ].map((row) => (
                            <div key={row.tag} className="mt-1 flex items-center gap-2 text-xs">
                              <span className="w-14 shrink-0 text-[#70897B]">
                                {t(`dash.${row.tag}`)}
                              </span>
                              <span className="h-3 flex-1 overflow-hidden rounded-full bg-[#E3EEE6]">
                                <span
                                  className={`block h-3 rounded-full ${row.bar}`}
                                  style={{
                                    width: `${Math.max(4, (row.value / metric.scale) * 100)}%`,
                                  }}
                                />
                              </span>
                              <span className="w-16 shrink-0 text-right text-[#3C5A4B]">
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
                <div className="mt-8 rounded-xl border border-[#2E7D5B] bg-[#EAF3ED] p-4">
                  <p className="text-sm font-semibold text-[#18392B]">{t('dash.after.title')}</p>
                  {sessions.length >= 3 ? (
                    <>
                      <p className="mt-2 text-sm text-[#3C5A4B]">
                        {t('dash.after.ready', { count: sessions.length })}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/after-test')}
                        className="mt-3 w-full rounded-xl bg-[#2E7D5B] px-4 py-3 text-base font-semibold text-white transition hover:bg-[#25684B]"
                      >
                        {t('dash.after.take')}
                      </button>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-[#3C5A4B]">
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

              <h2 className="mt-8 text-base font-semibold text-[#18392B]">
                {t('dash.beforeAfter')}
              </h2>
              {activeAfter ? (
                <div className="mt-3 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4">
                  {Object.entries(QUESTION_LABELS).map(([key, labelKey]) => {
                    const beforeValue = activeBefore?.answers?.[key]
                    const afterValue = activeAfter.answers[key]
                    const delta = beforeValue ? afterValue - beforeValue : 0

                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between border-b border-[#DCE9DF] py-2 text-sm last:border-b-0"
                      >
                        <span className="text-[#3C5A4B]">{t(labelKey)}</span>
                        <span className="text-[#5E7A6B]">
                          {beforeValue ?? '–'} → {afterValue}
                          {delta > 0 && <span className="ml-2 text-[#2E7D5B]">+{delta}</span>}
                          {delta < 0 && <span className="ml-2 text-[#8B2E2E]">{delta}</span>}
                        </span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4 text-sm text-[#5E7A6B]">
                  {activeBefore ? t('dash.afterPending') : t('dash.noAssessments')}
                </p>
              )}

              <h2 className="mt-8 text-base font-semibold text-[#18392B]">{t('dash.recent')}</h2>
              {stats.total === 0 ? (
                <p className="mt-3 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-4 text-sm text-[#5E7A6B]">
                  {t('dash.noGames')}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {activeSessions.slice(0, 5).map((session) => (
                    <li
                      key={session.id}
                      className="rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] px-4 py-3 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#18392B]">
                          {labelGame(session.game)}
                        </span>
                        <span className="text-[#5E7A6B]">
                          {formatDay(session.created_at)}
                        </span>
                      </div>
                      <div className="mt-1 text-[#5E7A6B]">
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
                        <p className="mt-1 text-xs text-[#2E7D5B]">
                          {t('dash.felt', { mood: t(`mood.${session.mood}`).toLowerCase() })}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={() => navigate('/home')}
                className="mt-8 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-4 text-lg font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
              >
                {t('dash.backHome')}
              </button>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default Dashboard
