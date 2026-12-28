import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import { AreaBand, CornerAccent, FloatingShapes, AREA_COLORS } from '../components/Accents'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import MoodDisplay from '../components/MoodDisplay'
import PixelSparkle from '../components/PixelSparkle'
import ReflectionQuestion from '../components/ReflectionQuestion'
import RemindersCard from '../components/RemindersCard'
import StreakFlame from '../components/StreakFlame'
import Toast from '../components/Toast'
import { loadFavorites, toggleFavorite } from '../favorites'
import {
  loadTodayMood,
  localToday,
  saveTodayMood,
  todayGameFor,
} from '../dailyChallenge'
import { POINTS_PER_GAME, currentStreak, streakWeek, totalPoints } from '../dashboardLogic'
import { filterCurrentSessions, GAMES, skillGamesFor } from '../gamesList'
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

const GAME_SKILLS = ['Focus', 'Patience', 'Memory', 'Flexibility']

const SKILL_AREA = { Focus: 'focus', Patience: 'patience', Memory: 'memory', Flexibility: 'flexibility' }

const GAME_META = {
  'red-disk': { nameKey: 'games.red-disk.label', name: 'Red Disk', brief: 'redDisk.subtitle', emoji: '🎯' },
  'reverse-arrow': { nameKey: 'games.reverse-arrow.label', name: 'Reverse Arrow', brief: 'revArrow.subtitle', emoji: '↕️' },
  'colour-focus': { name: 'Colour Focus', brief: 'game.brief.colour-focus', emoji: '🎨' },
  'tower-streams': { name: 'Tower Streams', brief: 'game.brief.tower-streams', emoji: '🏰' },
  'calm-math': { name: 'Calm Math Sprint', brief: 'game.brief.calm-math', emoji: '➕' },
  'steady-diya': { nameKey: 'games.steady-diya.label', name: 'Steady Diya', brief: 'game.brief.steady-diya', emoji: '🪔' },
  'pattern-recall': { name: 'Mirror Path', brief: 'game.brief.pattern-recall', emoji: '🪞' },
  'market-bag': { nameKey: 'games.market-bag.label', name: 'Market Bag', brief: 'game.brief.market-bag', emoji: '🛍️' },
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
  if (skill === 'Flexibility') {
    return (
      <svg viewBox="0 0 12 12" className="h-6 w-6 shrink-0" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="1" y="2" width="4" height="2" fill={color} />
        <rect x="5" y="1" width="2" height="4" fill={color} />
        <rect x="7" y="8" width="4" height="2" fill={color} />
        <rect x="5" y="7" width="2" height="4" fill={color} />
        <rect x="4" y="4" width="4" height="4" fill={color} opacity="0.55" />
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

/* Distinct original SVG illustration for every game. */
function GamePixelIcon({ gameId }) {
  if (gameId === 'red-disk') {
    return (
      <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="8" fill="#1E293B" />
        <circle cx="16" cy="13" r="8" fill="none" stroke="#FCA5A5" strokeWidth="1.5" opacity="0.45" />
        <circle cx="16" cy="13" r="5.5" fill="#EF4444" stroke="#FECACA" strokeWidth="1.5" />
        <circle cx="14.2" cy="11.2" r="1.4" fill="#FEE2E2" opacity="0.9" />
        <rect x="13" y="22" width="6" height="5" rx="1.5" fill="#94A3B8" />
        <circle cx="16" cy="26.5" r="3" fill="#64748B" />
      </svg>
    )
  }
  if (gameId === 'reverse-arrow') {
    return (
      <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden="true">
        <rect x="2" y="2" width="28" height="28" rx="8" fill="#E6F2FF" />
        <path d="M11 22V10M11 10l-4 4M11 10l4 4" fill="none" stroke="#5B32C9" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 10v12M21 22l-4-4M21 22l4-4" fill="none" stroke="#0066FF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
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
        <rect x="3" y="11" width="10" height="3" fill="#548B91" />
        <rect x="5" y="6" width="6" height="5" fill="#548B91" />
        <rect x="7" y="8" width="2" height="2" fill="#FFFFFF" />
        <rect x="5" y="1" width="1" height="5" fill="#366166" />
        <rect x="6" y="1" width="4" height="2" fill="#F2C5A8" />
      </svg>
    )
  }
  if (gameId === 'calm-math') {
    return (
      <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="1" y="6" width="7" height="2" fill="#B77D5F" />
        <rect x="3" y="4" width="2" height="6" fill="#B77D5F" />
        <rect x="10" y="5" width="5" height="2" fill="#F2C5A8" />
        <rect x="10" y="9" width="5" height="2" fill="#F2C5A8" />
      </svg>
    )
  }
  if (gameId === 'steady-diya') {
    return (
      <img
        src="/diya-icon.png"
        alt=""
        className="h-9 w-9 rounded-lg object-contain"
        aria-hidden="true"
      />
    )
  }
  if (gameId === 'market-bag') {
    return (
      <svg viewBox="0 0 16 16" className="h-8 w-8" aria-hidden="true" shapeRendering="crispEdges">
        <rect x="5" y="2" width="6" height="1" fill="#3F7A52" />
        <rect x="4" y="3" width="1" height="3" fill="#3F7A52" />
        <rect x="11" y="3" width="1" height="3" fill="#3F7A52" />
        <rect x="2" y="6" width="12" height="8" fill="#5B32C9" />
        <rect x="5" y="8" width="3" height="3" fill="#F2C5A8" />
        <rect x="9" y="9" width="2" height="2" fill="#FFB84D" />
      </svg>
    )
  }
  // Distinct Mirror Path illustration: grid, diagonal mirror, light ray, and glowing exit orb
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#EEF3E9" />
      <rect x="7" y="7" width="18" height="18" rx="3" fill="#FFFDF9" stroke="#C5D8C6" strokeWidth="1.5" />
      <line x1="7" y1="16" x2="16" y2="16" stroke="#5B32C9" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="16" y1="16" x2="16" y2="25" stroke="#5B32C9" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="12" y1="20" x2="20" y2="12" stroke="#3A2382" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="13" y1="19" x2="19" y2="13" stroke="#C4B5FD" strokeWidth="1" strokeLinecap="round" />
      <circle cx="16" cy="25.5" r="2.6" fill="#3F7A52" />
    </svg>
  )
}

function ProgressSteps({ currentStep, done }) {
  const { t } = useLanguage()
  const allComplete = done && currentStep === 5

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5B32C9]">{t('guide.today')}</p>
        <p className="text-xs font-medium text-[#746F80]">
          {t('common.stepOf', { current: currentStep })}
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-2" aria-label={t('guide.progressLabel')}>
        {GUIDE_STEPS.map((label, index) => {
          const number = index + 1
          const complete = allComplete || number < currentStep
          const active = number === currentStep
          return (
            <li key={label} aria-current={active ? 'step' : undefined} className="text-center">
              <div
                className={`h-2 rounded-full transition-colors duration-300 ${
                  complete ? 'bg-[#A9C6A5]' : active ? 'bg-[#5B32C9]' : 'bg-[#EAE4F3]'
                }`}
              />
              <p
                className={`mt-1.5 text-[11px] font-semibold ${
                  active ? 'text-[#3A2382]' : complete ? 'text-[#3F7A52]' : 'text-[#A39AAE]'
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
  const [favorites, setFavorites] = useState(() => loadFavorites())
  const [openCategories, setOpenCategories] = useState({})
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const guideRef = useRef(null)

  function toggleCategory(skill) {
    setOpenCategories((prev) => ({ ...prev, [skill]: !prev[skill] }))
  }

  function handleToggleFavorite(gameId) {
    const isFav = favorites.includes(gameId)
    const next = toggleFavorite(favorites, gameId)
    setFavorites(next)
    window.dispatchEvent(new Event('stillpoint-favorites-changed'))
    setToast(isFav ? t('home.favRemoved') : t('home.favAdded'))
  }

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
    <main className="tc-home-background min-h-dvh px-4 pb-12 pt-1 text-[#30283D] sm:px-6">
      <div className="mx-auto w-full max-w-[1140px]">
        <AppHeader />

        {error ? (
          <p role="alert" className="mt-5 rounded-2xl border border-[#F2C1B8] bg-[#FFF2E9] px-4 py-3 text-sm text-[#8A3122]">
            {error}
          </p>
        ) : user && assessment ? (
          <div className="tc-page-enter mt-5 space-y-6">
            {/* 1. Compact Welcome Hero */}
            <section
              className="rounded-[24px] border border-[#E4D9FC]/80 px-5 py-5 sm:px-7 sm:py-6"
              style={{
                background: 'linear-gradient(135deg, #FFFDF9 0%, #F6F1FF 100%)',
                boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)',
              }}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5B32C9]">
                    Your personal space
                  </p>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#30283D] sm:text-3xl">
                    {t('guide.welcome', { name: user.name })}
                  </h1>
                  <p className="mt-1 text-sm text-[#746F80]">
                    A little progress every day makes a difference.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2.5 rounded-[18px] border border-[#E4D9FC] bg-[#F0EAFE] px-4 py-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#5B32C9] shadow-sm" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#746F80]">
                        {t('guide.points')}
                      </p>
                      <p className="text-lg font-bold leading-tight text-[#3A2382]">{points}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-[18px] border border-[#F2C5A8]/70 bg-[#FFF2E9] px-4 py-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#B77D5F] shadow-sm" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                        <path d="M13 2s4 3.5 4 8a5 5 0 01-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 1-5 2-6zm-1 18a7 7 0 007-7c0-1.6-.5-3-1.3-4.2.1 2.2-.9 4.2-2.7 5.2-.1-2-1.2-3.7-2.6-4.7-.5 1.8-1.4 3.1-2.8 4.1A5 5 0 0012 20z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#746F80]">
                        Streak
                      </p>
                      <p className="text-lg font-bold leading-tight text-[#30283D]">
                        {streak} {streak === 1 ? t('common.day') : t('common.days')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Balanced Two-Column Hero: Current Goal (left) + Daily Journey (right) */}
            {(() => {
              const goalGroup = gameGroups.find((g) => g.skill === assessment.skill) ?? gameGroups[0]
              const otherGroups = gameGroups.filter((g) => g.skill !== goalGroup.skill)

              const CATEGORY_THEME = {
                Focus: { bg: '#F0EAFE', accent: '#5B32C9', heading: '#3A2382', chip: '#FFFDF9' },
                Patience: { bg: '#F7EEE8', accent: '#B77D5F', heading: '#7A4E38', heading2: '#B77D5F', chip: '#FFFDF9' },
                Memory: { bg: '#EEF3E9', accent: '#3F7A52', heading: '#3F5C47', chip: '#FFFDF9' },
                Flexibility: { bg: '#EAF3F4', accent: '#548B91', heading: '#366166', chip: '#FFFDF9' },
              }
              const goalTheme = CATEGORY_THEME[goalGroup.skill] || CATEGORY_THEME.Focus

              return (
                <>
                  <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
                    {/* Left Column: Your Current Goal */}
                    <section
                      aria-label={t(`skill.${goalGroup.skill}`)}
                      className="flex flex-col rounded-[24px] p-5 sm:p-6"
                      style={{
                        backgroundColor: goalTheme.bg,
                        boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFFDF9] shadow-sm">
                            <GroupPixelIcon skill={goalGroup.skill} />
                          </span>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.1em]" style={{ color: goalTheme.accent }}>
                              Your current goal
                            </p>
                            <h2 className="text-xl font-bold tracking-tight" style={{ color: goalTheme.heading }}>
                              {t(`skill.${goalGroup.skill}`)}
                            </h2>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#FFFDF9] px-3 py-1 text-xs font-semibold text-[#3A2382] shadow-sm">
                          {t('guide.yourGoal')}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm text-[#746F80]">
                        {t(`skill.${goalGroup.skill}.desc`)}
                      </p>

                      <div className="mt-4 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                        {goalGroup.games.map((game) => {
                          const meta = GAME_META[game.id]
                          if (!meta) return null
                          const displayName = meta.nameKey ? t(meta.nameKey) : meta.name
                          const isFav = favorites.includes(game.id)
                          return (
                            <div
                              key={game.id}
                              className="group relative flex flex-col justify-between rounded-[20px] bg-[#FFFDF9] p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(58,35,130,0.10)]"
                              style={{ boxShadow: '0 4px 16px rgba(58, 35, 130, 0.05)' }}
                            >
                              <button
                                type="button"
                                aria-pressed={isFav}
                                aria-label={isFav ? t('home.favRemoved') : t('home.favAdded')}
                                onClick={() => handleToggleFavorite(game.id)}
                                className={`absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-base transition hover:bg-[#FFF2E9] ${
                                  isFav ? 'text-[#D45D49]' : 'text-[#A39AAE]'
                                }`}
                              >
                                {isFav ? '♥' : '♡'}
                              </button>

                              <button
                                type="button"
                                onClick={() => navigate(game.to)}
                                aria-label={t('guide.playGame', { game: displayName })}
                                className="flex min-h-[48px] min-w-0 flex-1 flex-col items-start text-left"
                              >
                                <span
                                  className="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                                  style={{ backgroundColor: goalTheme.bg }}
                                >
                                  <GamePixelIcon gameId={game.id} />
                                </span>
                                <span className="mt-3 text-[1.1rem] font-bold text-[#30283D]">
                                  {displayName}
                                </span>
                                <span className="mt-0.5 text-xs leading-5 text-[#746F80]">
                                  {t(meta.brief)}
                                </span>
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </section>

                    {/* Right Column: Your Daily Journey (Today's Session) */}
                    <section
                      ref={guideRef}
                      tabIndex={-1}
                      className="flex flex-col rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5 focus:outline-none sm:p-6"
                      style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)' }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#3F7A52]">
                            Daily wellness habit
                          </p>
                          <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-[#30283D]">
                            Your daily journey
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={startGuidedSession}
                          className="np-btn np-btn-primary hidden px-4 py-2 text-xs sm:inline-flex"
                        >
                          {t('guide.startSession')}
                        </button>
                      </div>

                      <ProgressSteps currentStep={currentStep} done={activeGuide.done} />

                      <div className="mt-4 flex-1 rounded-[18px] bg-[#F8F5FC] p-4">
                        {currentStep === 1 && (
                          <div>
                            <h3 className="text-lg font-bold text-[#30283D]">
                              {t('guide.moodQuestion')}
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-[#746F80]">
                              {t('guide.moodInstruction')}
                            </p>
                            <MoodDisplay
                              variant="picker"
                              value={mood}
                              onSelect={chooseMood}
                              className="mt-3"
                            />
                          </div>
                        )}

                        {currentStep === 2 && (
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-lg font-bold text-[#30283D]">
                                {t('guide.breathTitle')}
                              </h3>
                              {mood === 'Frustrated' && (
                                <span className="rounded-full bg-[#F0EAFE] px-3 py-0.5 text-xs font-semibold text-[#3A2382]">
                                  {t('guide.suggestedForMood')}
                                  {' '}
                                  <MoodDisplay mood={mood} />
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs leading-5 text-[#746F80]">
                              {mood === 'Frustrated'
                                ? t('guide.breathFrustrated')
                                : t('guide.breathCalm')}{' '}
                              {t('guide.breathSkip')}
                            </p>
                            <BreathingPause
                              key={`guided-breathing-${mood}`}
                              seconds={30}
                              lockDuration
                              inline
                              eyebrow={t('guide.breathingEyebrow')}
                              hint={t('guide.breathingHint')}
                              onDone={handleBreathingDone}
                            />
                          </div>
                        )}

                        {currentStep === 3 && todayGame && (
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-bold text-[#30283D]">
                                {todayGame.name}
                              </h3>
                              <span className="rounded-full bg-[#F0EAFE] px-3 py-0.5 text-xs font-semibold text-[#3A2382]">
                                {t('guide.suggestedForMood')}
                                {' '}
                                <MoodDisplay mood={mood} />
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm leading-6 text-[#746F80]">
                              {t(todayGame.reason)}
                            </p>
                            <p className="mt-1.5 text-xs font-semibold text-[#3F7A52]">
                              {t('guide.skill', { skill: t(`skill.${todayGame.skill}`) })}
                            </p>
                            <button
                              type="button"
                              onClick={() => navigate(todayGame.to)}
                              className="np-btn np-btn-primary mt-4 w-full px-4 py-3 text-base"
                            >
                              {t('guide.playGame', { game: todayGame.name })}
                            </button>
                            <p className="mt-2 text-xs text-[#A39AAE]">
                              {t('guide.finishInstructions')}
                            </p>
                          </div>
                        )}

                        {currentStep === 4 && todayGame && (
                          <div>
                            <h3 className="text-lg font-bold text-[#30283D]">
                              {t('guide.reflectionTitle')}
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-[#746F80]">
                              {t('guide.reflectionIntro', { game: todayGame.name })}
                            </p>
                            <ReflectionQuestion
                              sessionId={todaySession?.id}
                              onSaved={handleReflectionSaved}
                            />
                            <button
                              type="button"
                              onClick={() => updateGuide({ reflectionDone: true })}
                              className="np-btn mt-3 w-full px-4 py-2.5 text-sm"
                            >
                              {t('guide.continueSummary')}
                            </button>
                          </div>
                        )}

            {/* 2. Compact Completed Summary vs Active Step */}
                        {currentStep === 5 && todayGame && todaySession && summary && (
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-baseline gap-2.5">
                                <span className="text-2xl font-bold text-[#5B32C9]">{summary.today}%</span>
                                {summary.previous !== null && (
                                  <span className="text-xs font-medium text-[#746F80]">
                                    {t('guide.lastTime', { score: summary.previous })}
                                  </span>
                                )}
                                {summary.previous !== null && (
                                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                                    summary.today >= summary.previous
                                      ? 'bg-[#EEF3E9] text-[#3F5C47]'
                                      : 'bg-[#FFF2E9] text-[#B77D5F]'
                                  }`}>
                                    {summary.today >= summary.previous ? `+${summary.today - summary.previous}%` : `${summary.today - summary.previous}%`}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs font-medium text-[#746F80]">
                                {todayGame.name} · {t(`skill.${todayGame.skill}`)}
                              </span>
                            </div>

                            <details className="mt-2.5 rounded-xl bg-[#FFFDF9] px-3 py-2 text-xs">
                              <summary className="cursor-pointer font-semibold text-[#3A2382]">
                                {t('guide.oneTip')} & details ▾
                              </summary>
                              <p className="mt-1.5 leading-5 text-[#30283D]">
                                {t(summary.messageKey, summary.messageParams)}
                              </p>
                              <p className="mt-1 leading-5 text-[#746F80]">{t(tip)}</p>
                            </details>

                            {!activeGuide.done && (
                              <button
                                type="button"
                                onClick={finishSession}
                                className="np-btn np-btn-primary mt-3 w-full px-4 py-2.5 text-sm"
                              >
                                {t('guide.done')}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={startGuidedSession}
                        className="np-btn np-btn-primary mt-4 w-full px-4 py-3 text-sm sm:hidden"
                      >
                        {t('guide.startSession')}
                      </button>
                    </section>
                  </div>

                  {/* 3. Compact Collapsible Skill Categories (Patience / Memory / Flexibility) */}
                  <section aria-label="Skill categories" className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
                    {otherGroups.map((group) => {
                      const theme = CATEGORY_THEME[group.skill] || CATEGORY_THEME.Memory
                      const isOpen = Boolean(openCategories[group.skill])
                      return (
                        <section
                          key={group.skill}
                          aria-label={t(`skill.${group.skill}`)}
                          className="rounded-[20px] p-4 transition-shadow hover:shadow-[0_12px_28px_rgba(58,35,130,0.08)]"
                          style={{
                            backgroundColor: theme.bg,
                            boxShadow: '0 8px 24px rgba(58, 35, 130, 0.05)',
                          }}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => toggleCategory(group.skill)}
                            className="flex min-h-[48px] w-full items-center gap-3 text-left"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFDF9] shadow-sm">
                              <GroupPixelIcon skill={group.skill} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xl font-bold tracking-tight" style={{ color: theme.heading }}>
                                {t(`skill.${group.skill}`)}
                              </span>
                              <span className="block text-[0.95rem] text-[#746F80]">
                                {group.games.length} {t('common.games')}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={`text-base font-bold text-[#746F80] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                            >
                              ▾
                            </span>
                          </button>

                          {isOpen && (
                            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-black/5 pt-3">
                              {group.games.map((game) => {
                                const meta = GAME_META[game.id]
                                if (!meta) return null
                                const displayName = meta.nameKey ? t(meta.nameKey) : meta.name
                                const isFav = favorites.includes(game.id)
                                return (
                                  <div
                                    key={game.id}
                                    className="group relative flex min-w-0 flex-col items-center rounded-[18px] bg-[#FFFDF9] p-3 text-center transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(58,35,130,0.09)]"
                                    style={{ boxShadow: '0 4px 12px rgba(58, 35, 130, 0.04)' }}
                                  >
                                    <button
                                      type="button"
                                      aria-pressed={isFav}
                                      aria-label={isFav ? t('home.favRemoved') : t('home.favAdded')}
                                      onClick={() => handleToggleFavorite(game.id)}
                                      className={`absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-base transition hover:bg-[#FFF2E9] ${
                                        isFav ? 'text-[#D45D49]' : 'text-[#A39AAE]'
                                      }`}
                                    >
                                      {isFav ? '♥' : '♡'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => navigate(game.to)}
                                      aria-label={t('guide.playGame', { game: displayName })}
                                      className="flex min-h-[48px] w-full min-w-0 flex-col items-center gap-1.5 pt-1"
                                    >
                                      <span
                                        className="flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                                        style={{ backgroundColor: theme.bg }}
                                      >
                                        <GamePixelIcon gameId={game.id} />
                                      </span>
                                      <span className="line-clamp-2 text-[1.1rem] font-bold leading-snug text-[#30283D]">
                                        {displayName}
                                      </span>
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </section>
                      )
                    })}
                  </section>
                </>
              )
            })()}

            {/* 4. Weekly Progress & Streak Section */}
            <section
              className="rounded-[24px] border border-[#E4D9FC]/70 bg-[#FFFDF9] p-5 sm:p-6"
              style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)' }}
              aria-label={t('streak.aria')}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <StreakFlame lit={playedToday} streak={streak} />
                  <div>
                    <h2 className="text-lg font-bold text-[#30283D]">Your weekly progress</h2>
                    <p className="text-xs text-[#746F80]">
                      {playedToday
                        ? 'Every small step counts. Keep going!'
                        : t('streak.unlit')}
                    </p>
                  </div>
                </div>

                <ol className="grid grid-cols-7 gap-2" aria-label={t('streak.last7')}>
                  {week.map((day) => (
                    <li key={day.day} className="flex flex-col items-center gap-1">
                      <span aria-hidden="true" className="text-[11px] font-semibold text-[#A39AAE]">
                        {day.weekday}
                      </span>
                      <span
                        aria-hidden="true"
                        title={day.day}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition ${
                          day.played
                            ? 'bg-[#A9C6A5] text-[#1E3B25]'
                            : day.isToday
                              ? 'bg-[#F0EAFE] text-[#3A2382] ring-2 ring-[#5B32C9] ring-offset-2 ring-offset-[#FFFDF9]'
                              : 'bg-[#F8F5FC] text-[#A39AAE]'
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
              </div>
            </section>

            {/* 5. Secondary Shortcuts: Breathing, Dashboard, Reminders */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => navigate('/breathing')}
                className="flex items-center gap-3 rounded-[20px] border border-[#E4D9FC]/60 bg-[#EEF3E9] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(58,35,130,0.08)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#3F7A52] shadow-sm" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 12q4-5 8 0t8 0" />
                    <path d="M4 17q4-4 8 0t8 0" />
                  </svg>
                </span>
                <div>
                  <span className="block text-sm font-bold text-[#30283D]">{t('breathing.page.eyebrow')}</span>
                  <span className="block text-xs text-[#3F7A52]">Take a gentle pause</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-3 rounded-[20px] border border-[#E4D9FC]/60 bg-[#F0EAFE] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(58,35,130,0.08)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#5B32C9] shadow-sm" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 20V10" />
                    <path d="M10 20V4" />
                    <path d="M16 20v-6" />
                    <path d="M22 20H2" />
                  </svg>
                </span>
                <div>
                  <span className="block text-sm font-bold text-[#30283D]">{t('guide.dashboard')}</span>
                  <span className="block text-xs text-[#746F80]">Streaks & badges</span>
                </div>
              </button>

              <details className="rounded-[20px] border border-[#E4D9FC]/60 bg-[#FFF2E9] p-4">
                <summary className="flex cursor-pointer list-none items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFDF9] text-[#B77D5F] shadow-sm" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 01-3.46 0" />
                    </svg>
                  </span>
                  <span className="flex-1 text-left">
                    <span className="block text-sm font-bold text-[#30283D]">{t('reminders.heading')}</span>
                    <span className="block text-xs text-[#746F80]">Daily gentle nudge ▾</span>
                  </span>
                </summary>
                <div className="mt-3">
                  <RemindersCard streak={streak} onOpenSession={startGuidedSession} />
                </div>
              </details>
            </section>
          </div>
        ) : (
          <p className="mt-8 text-sm text-[#746F80]">{t('guide.loading')}</p>
        )}
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </main>
  )
}

export default Home
