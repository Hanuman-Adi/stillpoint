import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import { AreaBand, CornerAccent, FloatingShapes, AREA_COLORS } from '../components/Accents'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import PixelSparkle from '../components/PixelSparkle'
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
import { filterCurrentSessions, skillGamesFor } from '../gamesList'
import { useLanguage } from '../LanguageContext'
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

const GAME_SKILLS = ['Focus', 'Patience', 'Memory']

const SKILL_AREA = { Focus: 'focus', Patience: 'patience', Memory: 'memory' }

const GAME_META = {
  'colour-focus': { name: 'Colour Focus', brief: 'game.brief.colour-focus' },
  'tower-streams': { name: 'Tower Streams', brief: 'game.brief.tower-streams' },
  'calm-math': { name: 'Calm Math Sprint', brief: 'game.brief.calm-math' },
  'pattern-recall': { name: 'Mirror Path', brief: 'game.brief.pattern-recall' },
}

/* Small pixel icons for the three skill groups, in the area colour. */
function GroupPixelIcon({ skill }) {
  const color = AREA_COLORS[SKILL_AREA[skill]]
  if (skill === 'Focus') {
    return (
      <svg viewBox="0 0 12 12" className="h-6 w-6 shrink-0" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="0" y="0" width="12" height="12" fill="#FFFFFF" />
        <rect x="2" y="2" width="8" height="8" fill={color} />
        <rect x="4" y="4" width="4" height="4" fill="#FFFFFF" />
        <rect x="5" y="5" width="2" height="2" fill={color} />
      </svg>
    )
  }
  if (skill === 'Patience') {
    return (
      <svg viewBox="0 0 12 12" className="h-6 w-6 shrink-0" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="1" y="0" width="10" height="1" fill="#5A5C61" />
        <rect x="1" y="11" width="10" height="1" fill="#5A5C61" />
        <rect x="2" y="1" width="8" height="1" fill={color} opacity="0.5" />
        <rect x="3" y="2" width="6" height="1" fill={color} opacity="0.7" />
        <rect x="4" y="3" width="4" height="1" fill={color} />
        <rect x="5" y="4" width="2" height="1" fill={color} />
        <rect x="5" y="5" width="2" height="3" fill={color} />
        <rect x="4" y="9" width="4" height="1" fill={color} />
        <rect x="3" y="10" width="6" height="1" fill={color} opacity="0.7" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 12 12" className="h-6 w-6 shrink-0" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="5" y="0" width="2" height="1" fill="#FFB84D" />
      <rect x="4" y="1" width="4" height="1" fill="#FFB84D" />
      <rect x="5" y="2" width="2" height="1" fill="#FFE1A0" />
      <rect x="2" y="4" width="8" height="1" fill={color} />
      <rect x="3" y="5" width="6" height="2" fill={color} opacity="0.8" />
      <rect x="2" y="7" width="8" height="1" fill={color} opacity="0.6" />
      <rect x="3" y="8" width="6" height="1" fill={color} opacity="0.4" />
    </svg>
  )
}

/* Small original pixel icon for each game. */
function GamePixelIcon({ gameId }) {
  if (gameId === 'colour-focus') {
    return (
      <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="1" y="1" width="6" height="6" fill="#EF4444" />
        <rect x="9" y="1" width="6" height="6" fill="#2563EB" />
        <rect x="1" y="9" width="6" height="6" fill="#22C55E" />
        <rect x="9" y="9" width="6" height="6" fill="#FACC15" />
      </svg>
    )
  }
  if (gameId === 'tower-streams') {
    return (
      <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="3" y="11" width="10" height="3" fill="#6F5B7E" />
        <rect x="5" y="6" width="6" height="5" fill="#6F5B7E" />
        <rect x="7" y="8" width="2" height="2" fill="#FFFFFF" />
        <rect x="5" y="1" width="1" height="5" fill="#5A5C61" />
        <rect x="6" y="1" width="4" height="2" fill="#FFB84D" />
      </svg>
    )
  }
  if (gameId === 'calm-math') {
    return (
      <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="1" y="6" width="7" height="2" fill="#6F5B7E" />
        <rect x="3" y="4" width="2" height="6" fill="#6F5B7E" />
        <rect x="10" y="5" width="5" height="2" fill="#FFB84D" />
        <rect x="10" y="9" width="5" height="2" fill="#FFB84D" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="1" y="1" width="4" height="4" fill="#6F5B7E" />
      <rect x="6" y="1" width="4" height="4" fill="#E6EEE7" />
      <rect x="11" y="1" width="4" height="4" fill="#E6EEE7" />
      <rect x="1" y="6" width="4" height="4" fill="#E6EEE7" />
      <rect x="6" y="6" width="4" height="4" fill="#E6EEE7" />
      <rect x="11" y="6" width="4" height="4" fill="#6F5B7E" />
      <rect x="1" y="11" width="4" height="4" fill="#E6EEE7" />
      <rect x="6" y="11" width="4" height="4" fill="#E6EEE7" />
      <rect x="11" y="11" width="4" height="4" fill="#E6EEE7" />
    </svg>
  )
}

function ProgressSteps({ currentStep, done }) {
  const { t } = useLanguage()
  const allComplete = done && currentStep === 5

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--tc-plum)]">{t('guide.today')}</p>
        <p className="text-xs text-[var(--tc-faint)]">
          {t('common.stepOf', { current: currentStep })}
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-1.5" aria-label={t('guide.progressLabel')}>
        {GUIDE_STEPS.map((label, index) => {
          const number = index + 1
          const complete = allComplete || number < currentStep
          const active = number === currentStep
          return (
            <li key={label} aria-current={active ? 'step' : undefined} className="text-center">
              <div
                className={`h-1.5 rounded-full ${
                  complete ? 'bg-[var(--tc-plum)]' : active ? 'bg-[#C8E0F4]' : 'bg-[#E2DDD2]'
                }`}
              />
              <p
                className={`mt-1.5 text-[11px] font-medium ${
                  active ? 'text-[var(--tc-charcoal)]' : complete ? 'text-[var(--tc-plum)]' : 'text-[var(--tc-faint)]'
                }`}
              >
                {t(`guide.step.${label.toLowerCase()}`)}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function StreakCard({ streak, week, playedToday }) {
  const { t } = useLanguage()

  return (
    <section
      className="np-card relative p-4"
      aria-label={t('streak.aria')}
    >
      <AreaBand variant="points" />
      <CornerAccent variant="points" />
      <div className="flex items-center gap-3">
        <StreakFlame lit={playedToday} streak={streak} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--tc-charcoal)]">{t('streak.week')}</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-5xl font-semibold leading-none text-[var(--tc-charcoal)]">{streak}</span>
            <span className="text-sm font-medium text-[var(--tc-muted)]">
              {streak === 1 ? t('common.day') : t('common.days')}
            </span>
          </p>
          <p className="mt-2 text-xs leading-5 text-[var(--tc-muted)]">
            {playedToday ? t('streak.lit') : t('streak.unlit')}
          </p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={t('streak.last7')}>
        {week.map((day) => (
          <li key={day.day} className="flex flex-col items-center gap-1">
            <span aria-hidden="true" className="text-[10px] font-medium text-[var(--tc-faint)]">
              {day.weekday}
            </span>
            <span
              aria-hidden="true"
              title={day.day}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                day.played
                  ? 'bg-[#C8E0F4] text-[var(--tc-charcoal)]'
                  : 'np-inset !rounded-full text-[var(--tc-faint)]'
              } ${
                day.isToday
                  ? 'ring-2 ring-[var(--tc-plum)] ring-offset-2 ring-offset-[#F7F5EF]'
                  : ''
              }`}
            >
              {day.played ? '✓' : day.dayNumber}
            </span>
            <span className="sr-only">
              {day.day}: {day.played ? t('streak.played') : t('streak.notPlayed')}
              {day.isToday ? `, ${t('streak.today')}` : ''}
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
  const { t } = useLanguage()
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

  const gameGroups = GAME_SKILLS.map((skill) => ({ skill, games: skillGamesFor(skill) }))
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
    <main className="min-h-screen bg-[var(--tc-cream)] px-5 py-8 text-[var(--tc-charcoal)] sm:py-12">
      <FloatingShapes />
      <div className="mx-auto w-full max-w-md lg:max-w-[1100px]">
        <AppHeader />

        {error ? (
          <p role="alert" className="mt-8 text-sm text-[#8B2E2E]">
            {error}
          </p>
        ) : user && assessment ? (
          <>
            <section className="np-card relative mt-8 p-6 sm:p-8">
              <AreaBand variant="breathing" />
              <CornerAccent variant="breathing" />
              <p className="text-sm text-[var(--tc-muted)]">
                {t('guide.signedIn', { username: user.username })}
              </p>
              <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
                {t('guide.welcome', { name: user.name })}
              </h1>

              {!playedToday && (
                <p className="np-inset mt-5 p-4 text-sm font-semibold text-[var(--tc-charcoal)]">
                  {t('guide.todayReminder')}
                </p>
              )}

              <button
                type="button"
                onClick={startGuidedSession}
                className="np-btn np-btn-primary mt-5 w-full px-4 py-4 text-lg"
              >
                {t('guide.startSession')}
              </button>
            </section>

            {/* Desktop: session on the left; points, streak and reminders on the right. */}
            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div>
                <section
                  ref={guideRef}
                  tabIndex={-1}
                  className="np-card relative scroll-mt-6 p-5 focus:outline-none sm:p-6"
                >
                  <CornerAccent variant="breathing" className="right-3 top-3" />
                  <ProgressSteps currentStep={currentStep} done={activeGuide.done} />

                  <div className="mt-5">
                    {currentStep === 1 && (
                      <div>
                        <h2 className="text-2xl font-semibold">
                          {t('guide.moodQuestion')}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[var(--tc-muted)]">
                          {t('guide.moodInstruction')}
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
                                className={`np-btn px-3 py-2.5 text-sm ${active ? 'np-btn--on' : ''}`}
                              >
                                {t(`mood.${option}`)}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {currentStep === 2 && (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-2xl font-semibold">
                            {t('guide.breathTitle')}
                          </h2>
                          {mood === 'Frustrated' && (
                            <span className="np-badge bg-[#C8E0F4]">
                              {t('guide.suggestedForMood', { mood: t(`mood.${mood}`) })}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-[var(--tc-muted)]">
                          {mood === 'Frustrated'
                            ? t('guide.breathFrustrated')
                            : t('guide.breathCalm')}{' '}
                          {t('guide.breathSkip')}
                        </p>
                        <BreathingPause
                          key={`guided-breathing-${mood}`}
                          seconds={30}
                          lockDuration
                          eyebrow={t('guide.breathingEyebrow')}
                          hint={t('guide.breathingHint')}
                          onDone={handleBreathingDone}
                        />
                      </div>
                    )}

                    {currentStep === 3 && todayGame && (
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-2xl font-semibold">
                            {todayGame.name}
                          </h2>
                          <span className="np-badge bg-[#C8E0F4]">
                            {t('guide.suggestedForMood', { mood: t(`mood.${mood}`) })}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--tc-muted)]">
                          {t(todayGame.reason)}
                        </p>
                        <p className="mt-2 text-xs font-medium text-[var(--tc-muted)]">
                          {t('guide.skill', { skill: todayGame.skill })}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate(todayGame.to)}
                          className="np-btn np-btn-primary mt-4 w-full px-4 py-3.5 text-lg"
                        >
                          {t('guide.playGame', { game: todayGame.name })}
                        </button>
                        <p className="mt-2 text-xs leading-5 text-[var(--tc-faint)]">
                          {t('guide.finishInstructions')}
                        </p>
                      </div>
                    )}

                    {currentStep === 4 && todayGame && (
                      <div>
                        <h2 className="text-2xl font-semibold">
                          {t('guide.reflectionTitle')}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-[var(--tc-muted)]">
                          {t('guide.reflectionIntro', { game: todayGame.name })}
                        </p>
                        <ReflectionQuestion
                          sessionId={todaySession?.id}
                          onSaved={handleReflectionSaved}
                        />
                        <button
                          type="button"
                          onClick={() => updateGuide({ reflectionDone: true })}
                          className="np-btn mt-3 w-full px-4 py-3 text-sm"
                        >
                          {t('guide.continueSummary')}
                        </button>
                      </div>
                    )}

                    {currentStep === 5 && todayGame && todaySession && summary && (
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="text-2xl font-semibold">
                              {t('guide.summaryTitle')}
                            </h2>
                            <p className="mt-1 text-sm text-[var(--tc-muted)]">
                              {todayGame.name} · {todayGame.skill}
                            </p>
                          </div>
                          {activeGuide.done && (
                            <span className="np-badge bg-[#C8E0F4]">
                              <PixelSparkle className="h-4 w-4" /> {t('guide.completed')}
                            </span>
                          )}
                        </div>

                        {activeGuide.done && (
                          <p
                            role="status"
                            className="np-inset mt-3 flex items-center gap-2 p-3 text-sm text-[var(--tc-charcoal)]"
                          >
                            <PixelSparkle /> {t('guide.sessionComplete')}
                          </p>
                        )}

                        <div className="np-inset mt-4 p-4">
                          <p className="text-xs font-medium text-[var(--tc-muted)]">
                            {t('guide.scoreVsLast')}
                          </p>
                          <div className="mt-1 flex items-baseline gap-3">
                            <p className="text-2xl font-semibold text-[var(--tc-plum)]">{summary.today}%</p>
                            {summary.previous !== null && (
                              <p className="text-xs text-[var(--tc-faint)]">
                                {t('guide.lastTime', { score: summary.previous })}
                              </p>
                            )}
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[var(--tc-charcoal)]">
                            {t(summary.messageKey, summary.messageParams)}
                          </p>
                        </div>

                        <div className="np-inset mt-3 p-4">
                          <p className="text-xs font-medium text-[var(--tc-muted)]">{t('guide.oneTip')}</p>
                          <p className="mt-1 text-sm leading-6 text-[var(--tc-charcoal)]">{t(tip)}</p>
                        </div>

                        <div className="np-inset mt-3 p-4">
                          <p className="text-xs font-medium text-[var(--tc-muted)]">
                            {t('guide.realMission', { skill: todayGame.skill })}
                          </p>
                          <p className="mt-1 text-sm leading-6 text-[var(--tc-charcoal)]">{t(mission)}</p>
                        </div>

                        <button
                          type="button"
                          disabled={activeGuide.done}
                          onClick={finishSession}
                          className="np-btn np-btn-primary mt-4 w-full px-4 py-3.5 text-lg"
                        >
                          {activeGuide.done ? t('guide.doneCheck') : t('guide.done')}
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              <div className="space-y-6">
                <section className="np-card relative p-4 text-center sm:p-5">
                  <AreaBand variant="points" />
                  <CornerAccent variant="points" />
                  <p className="text-xs font-medium text-[var(--tc-muted)]">{t('guide.points')}</p>
                  <p className="mt-1 text-4xl font-semibold text-[var(--tc-plum)]">{points}</p>
                  <p className="mt-1 text-xs text-[var(--tc-faint)]">
                    {t('guide.pointsPerGame', { count: POINTS_PER_GAME })}
                  </p>
                </section>

                <StreakCard streak={streak} week={week} playedToday={playedToday} />

                <RemindersCard streak={streak} onOpenSession={startGuidedSession} />
              </div>
            </div>

            <section className="np-card mt-6 p-6 sm:p-8">
              <h2 className="text-base font-semibold">{t('guide.playAny')}</h2>
              <p className="mt-1 text-xs leading-5 text-[var(--tc-faint)]">{t('guide.moreGames')}</p>

              <div className="mt-5 space-y-6">
                {gameGroups.map((group) => {
                  const isGoal = assessment.skill === group.skill
                  return (
                    <section
                      key={group.skill}
                      aria-label={t(`skill.${group.skill}`)}
                      className={`rounded-3xl p-3 ${isGoal ? 'ring-4 ring-[var(--tc-plum)]' : ''}`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <GroupPixelIcon skill={group.skill} />
                        <h3
                          className="text-sm font-semibold"
                          style={{ color: AREA_COLORS[SKILL_AREA[group.skill]] }}
                        >
                          {t(`skill.${group.skill}`)}
                        </h3>
                        {isGoal && (
                          <span className="np-badge bg-[var(--tc-plum)] text-white">
                            {t('guide.yourGoal')}
                          </span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {group.games.map((game) => {
                          const meta = GAME_META[game.id]
                          if (!meta) return null
                          return (
                            <button
                              key={game.id}
                              type="button"
                              onClick={() => navigate(game.to)}
                              aria-label={t('guide.playGame', { game: meta.name })}
                              className="np-card relative flex w-full items-center gap-4 p-4 text-left"
                            >
                              <CornerAccent variant={SKILL_AREA[group.skill]} />
                              <span className="np-inset np-bob flex h-12 w-12 shrink-0 items-center justify-center">
                                <GamePixelIcon gameId={game.id} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-lg font-semibold text-[var(--tc-charcoal)]">
                                  {meta.name}
                                </span>
                                <span className="mt-0.5 block text-sm leading-5 text-[var(--tc-muted)]">
                                  {t(meta.brief)}
                                </span>
                              </span>
                              <span
                                aria-hidden="true"
                                className="np-btn np-btn-primary h-11 w-11 shrink-0 text-base"
                              >
                                ▶
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </section>
                  )
                })}
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => navigate('/breathing')}
                  className="np-btn px-4 py-4 text-lg"
                >
                  {t('breathing.page.eyebrow')}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="np-btn px-4 py-4 text-lg"
                >
                  {t('guide.dashboard')}
                </button>
              </div>
            </section>
          </>
        ) : (
          <p className="mt-8 text-sm text-[var(--tc-muted)]">{t('guide.loading')}</p>
        )}
      </div>
    </main>
  )
}

export default Home
