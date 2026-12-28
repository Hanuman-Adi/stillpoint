import { Link } from 'react-router-dom'
import { getToken } from '../api'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'

const SKILL_CARDS = [
  {
    key: 'focus',
    title: 'Focus',
    tint: '#E6EEE7',
    accent: '#5E725F',
    line: 'Quiet distractions and notice what matters.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: 'patience',
    title: 'Patience',
    tint: '#F2D8C9',
    accent: '#6F5B7E',
    line: 'Slow your pace with calm, steady choices.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path d="M4 12 q4 -5 8 0 t8 0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M4 17 q4 -4 8 0 t8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'memory',
    title: 'Memory',
    tint: '#EEE8F2',
    accent: '#6F5B7E',
    line: 'Hold small patterns gently in mind.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <rect x="4" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="2" fill="currentColor" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="2" fill="currentColor" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" fill="#5E725F" />
      </svg>
    ),
  },
]

function GardenDiyaArt() {
  return (
    <div className="np-card bg-[#E6EEE7] p-5 sm:p-6" aria-hidden="true">
      <svg viewBox="0 0 360 240" className="mx-auto h-auto w-full max-w-[380px]">
        <rect x="0" y="0" width="360" height="240" rx="14" fill="#F7F5EF" />
        <circle cx="290" cy="54" r="30" fill="#F2D8C9" />
        <circle cx="290" cy="54" r="18" fill="#FFFFFF" />

        {/* Clouds */}
        <g className="tc-cloud-1">
          <rect x="28" y="46" width="84" height="18" rx="9" fill="#EEE8F2" />
          <circle cx="56" cy="46" r="13" fill="#EEE8F2" />
          <circle cx="80" cy="42" r="15" fill="#EEE8F2" />
        </g>

        {/* Solid layered hills */}
        <path d="M0 174 Q95 130 190 162 T360 154 L360 240 L0 240 Z" fill="#E6EEE7" />
        <path d="M0 196 Q130 162 245 188 T360 180 L360 240 L0 240 Z" fill="#5E725F" />

        {/* Garden leaves */}
        <path d="M56 184 C42 150, 50 116, 74 102 C82 134, 78 164, 56 184 Z" fill="#5E725F" />
        <path d="M304 184 C318 150, 310 116, 286 102 C278 134, 282 164, 304 184 Z" fill="#5E725F" />

        {/* Plum diya with peach flame */}
        <ellipse cx="180" cy="196" rx="54" ry="11" fill="#F2D8C9" />
        <path d="M132 168 C140 198, 220 198, 228 168 Z" fill="#6F5B7E" />
        <ellipse cx="180" cy="168" rx="48" ry="8" fill="#EEE8F2" />
        <path className="tc-flame" d="M180 112 C196 136, 198 156, 180 168 C162 156, 164 136, 180 112 Z" fill="#F2D8C9" />
        <path className="tc-flame" d="M180 132 C188 144, 189 156, 180 163 C171 156, 172 144, 180 132 Z" fill="#FFFFFF" />
      </svg>
    </div>
  )
}

function FrontPage() {
  const { t } = useLanguage()
  const loggedIn = Boolean(getToken())

  return (
    <main className="min-h-screen px-5 pb-12 pt-4 text-[#2F3033] sm:px-8 sm:pt-6">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <section className="mt-8 grid grid-cols-1 items-center gap-8 py-4 lg:grid-cols-2 lg:gap-12 lg:py-8">
          <div>
            <h1 className="text-4xl font-bold leading-tight text-[#2F3033] sm:text-5xl">
              {t('front.title')}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-7 text-[#2F3033]">
              {t('front.subtitle')}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={loggedIn ? '/home' : '/register'}
                className="np-btn np-btn-primary px-7 py-3.5 text-base"
              >
                {loggedIn ? t('front.goHome') : t('front.getStarted')}
              </Link>
              {!loggedIn && (
                <Link
                  to="/login"
                  className="np-btn np-btn-secondary px-7 py-3.5 text-base"
                >
                  {t('front.logIn')}
                </Link>
              )}
            </div>
          </div>

          <GardenDiyaArt />
        </section>

        <section className="mt-10 pb-8 lg:mt-14" aria-label="Skills">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {SKILL_CARDS.map((card) => (
              <article key={card.key} className="np-card p-5">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9D4C8]"
                  style={{ backgroundColor: card.tint, color: card.accent }}
                >
                  {card.icon}
                </div>
                <h2 className="mt-3 text-xl font-bold text-[#2F3033]">{card.title}</h2>
                <p className="mt-1 text-base leading-6 text-[#2F3033]">{card.line}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default FrontPage
