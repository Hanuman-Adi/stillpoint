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

function ProgressSteps({ currentStep, done }) {
  const { t } = useLanguage()
  const allComplete = done && currentStep === 5

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#5B4BCF]">{t('guide.today')}</p>
        <p className="text-xs text-[#A1A1AA]">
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
                  complete ? 'bg-[#5B4BCF]' : active ? 'bg-[#C8E0F4]' : 'bg-[#D0D0D0]'
                }`}
              />
              <p
                className={`mt-1.5 text-[11px] font-medium ${
                  active ? 'text-[#3F3F46]' : complete ? 'text-[#5B4BCF]' : 'text-[#A1A1AA]'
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
      className="np-card mt-5 p-4"
      aria-label={t('streak.aria')}
    >
      <div className="flex items-center gap-3">
        <StreakFlame lit={playedToday} streak={streak} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#3F3F46]">{t('streak.week')}</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-5xl font-semibold leading-none text-[#3F3F46]">{streak}</span>
            <span className="text-sm font-medium text-[#71717A]">
              {streak === 1 ? t('common.day') : t('common.days')}
            </span>
          </p>
          <p className="mt-2 text-xs leading-5 text-[#71717A]">
            {playedToday ? t('streak.lit') : t('streak.unlit')}
          </p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={t('streak.last7')}>
        {week.map((day) => (
          <li key={day.day} className="flex flex-col items-center gap-1">
            <span aria-hidden="true" className="text-[10px] font-medium text-[#A1A1AA]">
              {day.weekday}
            </span>
            <span
              aria-hidden="true"
              title={day.day}
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                day.played
                  ? 'bg-[#C8E0F4] text-[#3F3F46]'
                  : 'np-inset !rounded-full text-[#A1A1AA]'
              } ${
                day.isToday
                  ? 'ring-2 ring-[#5B4BCF] ring-offset-2 ring-offset-[#E8E8E8]'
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
    <main className="min-h-screen bg-[#E8E8E8] px-5 py-8 text-[#52525B] sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AppHeader />

        <section className="np-card mt-8 p-6 sm:p-8">
          {error ? (
            <p role="alert" className="text-sm text-[#8B2E2E]">
              {error}
            </p>
          ) : user && assessment ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-[#71717A]">
                    {t('guide.signedIn', { username: user.username })}
                  </p>
                  <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
                    {t('guide.welcome', { name: user.name })}
                  </h1>
                </div>
                <div className="np-inset shrink-0 px-4 py-2 text-right">
                  <p className="text-xs font-medium text-[#71717A]">{t('guide.points')}</p>
                  <p className="text-2xl font-semibold text-[#5B4BCF]">{points}</p>
                  <p className="text-xs text-[#A1A1AA]">
                    {t('guide.pointsPerGame', { count: POINTS_PER_GAME })}
                  </p>
                </div>
              </div>

              {!playedToday && (
                <section
                  className="np-inset mt-5 flex items-center justify-between gap-3 p-4"
                  aria-label={t('guide.today')}
                >
                  <p className="text-sm font-semibold text-[#3F3F46]">
                    {t('guide.todayReminder')}
                  </p>
                  <button
                    type="button"
                    onClick={startGuidedSession}
                    className="np-btn np-btn-primary shrink-0 px-4 py-2 text-sm"
                  >
                    {t('guide.start')}
                  </button>
                </section>
              )}

              <StreakCard streak={streak} week={week} playedToday={playedToday} />

              <section
                ref={guideRef}
                tabIndex={-1}
                className="np-inset mt-6 scroll-mt-6 p-5 focus:outline-none"
              >
                <ProgressSteps currentStep={currentStep} done={activeGuide.done} />

                <div className="mt-5">
                  {currentStep === 1 && (
                    <div>
                      <h2 className="text-2xl font-semibold">
                        {t('guide.moodQuestion')}
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-[#71717A]">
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
                      <p className="mt-1 text-sm leading-6 text-[#71717A]">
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
                      <p className="mt-2 text-sm leading-6 text-[#71717A]">
                        {t(todayGame.reason)}
                      </p>
                      <p className="mt-2 text-xs font-medium text-[#71717A]">
                        {t('guide.skill', { skill: todayGame.skill })}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate(todayGame.to)}
                        className="np-btn np-btn-primary mt-4 w-full px-4 py-3.5 text-lg"
                      >
                        {t('guide.playGame', { game: todayGame.name })}
                      </button>
                      <p className="mt-2 text-xs leading-5 text-[#A1A1AA]">
                        {t('guide.finishInstructions')}
                      </p>
                    </div>
                  )}

                  {currentStep === 4 && todayGame && (
                    <div>
                      <h2 className="text-2xl font-semibold">
                        {t('guide.reflectionTitle')}
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-[#71717A]">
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
                          <p className="mt-1 text-sm text-[#71717A]">
                            {todayGame.name} · {todayGame.skill}
                          </p>
                        </div>
                        {activeGuide.done && (
                          <span className="np-badge bg-[#C8E0F4]">
                            {t('guide.completed')}
                          </span>
                        )}
                      </div>

                      {activeGuide.done && (
                        <p
                          role="status"
                          className="np-inset mt-3 p-3 text-sm text-[#52525B]"
                        >
                          {t('guide.sessionComplete')}
                        </p>
                      )}

                      <div className="np-card mt-4 p-4">
                        <p className="text-xs font-medium text-[#71717A]">
                          {t('guide.scoreVsLast')}
                        </p>
                        <div className="mt-1 flex items-baseline gap-3">
                          <p className="text-2xl font-semibold text-[#5B4BCF]">{summary.today}%</p>
                          {summary.previous !== null && (
                            <p className="text-xs text-[#A1A1AA]">
                              {t('guide.lastTime', { score: summary.previous })}
                            </p>
                          )}
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[#52525B]">
                          {t(summary.messageKey, summary.messageParams)}
                        </p>
                      </div>

                      <div className="np-card mt-3 p-4">
                        <p className="text-xs font-medium text-[#71717A]">{t('guide.oneTip')}</p>
                        <p className="mt-1 text-sm leading-6 text-[#52525B]">{t(tip)}</p>
                      </div>

                      <div className="np-card mt-3 p-4">
                        <p className="text-xs font-medium text-[#71717A]">
                          {t('guide.realMission', { skill: todayGame.skill })}
                        </p>
                        <p className="mt-1 text-sm leading-6 text-[#52525B]">{t(mission)}</p>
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

              <RemindersCard streak={streak} onOpenSession={startGuidedSession} />

              <section className="mt-8 border-t border-[#D0D0D0] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">{t('guide.playAny')}</h2>
                  <span className="text-xs text-[#A1A1AA]">
                    {t('guide.chosenSkill', { skill: assessment.skill })}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">{t('guide.moreGames')}</p>

                {gameGroups.map((group) => (
                  <div key={group.skill} className="mt-5">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <span
                        aria-hidden="true"
                        className={`np-icon ${
                          group.skill === 'Patience' ? 'np-icon-pink' : 'np-icon-blue'
                        }`}
                      >
                        ●
                      </span>
                      {t(`skill.${group.skill}`)}
                    </h3>
                    {group.games.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => navigate(game.to)}
                        className="np-btn mt-2 w-full px-4 py-4 text-lg"
                      >
                        {t(game.label)}
                      </button>
                    ))}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => navigate('/breathing')}
                  className="np-btn mt-3 w-full px-4 py-4 text-lg"
                >
                  {t('breathing.page.eyebrow')}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="np-btn mt-3 w-full px-4 py-3 text-base"
                >
                  {t('guide.dashboard')}
                </button>
              </section>
            </>
          ) : (
            <p className="text-sm text-[#71717A]">{t('guide.loading')}</p>
          )}
        </section>
      </div>
    </main>
  )
}

export default Home
