import { Link } from 'react-router-dom'
import { getToken } from '../api'
import AppHeader from '../components/AppHeader'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'

const SKILL_CARDS = [
  {
    key: 'focus',
    titleKey: 'skill.Focus',
    lineKey: 'front.card.focus.line',
    tint: '#E6EEE7',
    accent: '#5E725F',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: 'patience',
    titleKey: 'skill.Patience',
    lineKey: 'front.card.patience.line',
    tint: '#F2D8C9',
    accent: '#6F5B7E',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M4 12 q4 -5 8 0 t8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M4 17 q4 -4 8 0 t8 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'memory',
    titleKey: 'skill.Memory',
    lineKey: 'front.card.memory.line',
    tint: '#EEE8F2',
    accent: '#6F5B7E',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="currentColor" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill="currentColor" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" fill="currentColor" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill="#5E725F" />
      </svg>
    ),
  },
]

function FrontPage() {
  const { t } = useLanguage()
  const loggedIn = Boolean(getToken())

  return (
    <main className="min-h-dvh px-4 pb-12 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <section className="tc-page-enter mt-6 grid grid-cols-1 items-center gap-8 py-4 sm:mt-8 lg:grid-cols-2 lg:gap-12 lg:py-10">
          <div className="text-center lg:text-left">
            <h1 className="font-bold leading-tight text-[#2F3033]">
              {t('front.title')}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-7 text-[#56585D] lg:mx-0">
              {t('front.subtitle')}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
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

          <div className="np-card mx-auto flex w-full max-w-md flex-col items-center justify-center bg-white/90 p-7 text-center backdrop-blur-sm sm:p-9 lg:max-w-none">
            <Logo className="h-32 w-32 sm:h-40 sm:w-40" />
            <p className="mt-4 font-['Baloo_2'] text-xl font-bold text-[#2F3033]">
              {t('app.name')}
            </p>
            <div className="mt-2 flex gap-2" aria-hidden="true">
              <span className="h-1.5 w-8 rounded-full bg-[#6F5B7E]" />
              <span className="h-1.5 w-8 rounded-full bg-[#F2D8C9]" />
              <span className="h-1.5 w-8 rounded-full bg-[#5E725F]" />
            </div>
          </div>
        </section>

        <section className="tc-page-enter mt-6 pb-6 sm:mt-8" aria-label="Skills">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {SKILL_CARDS.map((card) => (
              <article
                key={card.key}
                className="np-card flex flex-col bg-white/90 p-5 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-1 sm:p-6"
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: card.tint, color: card.accent }}
                >
                  {card.icon}
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#2F3033]">{t(card.titleKey)}</h2>
                <p className="mt-1 flex-1 text-base leading-6 text-[#56585D]">{t(card.lineKey)}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E0DBD0]/80 pt-3 text-sm font-semibold">
                  {loggedIn ? (
                    <Link
                      to="/home"
                      className="text-[#6F5B7E] transition-colors hover:text-[#5C4A6A]"
                    >
                      {t('front.card.openGames')} →
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="text-[#6F5B7E] transition-colors hover:text-[#5C4A6A]"
                      >
                        {t('front.card.loginToPlay')}
                      </Link>
                      <span className="text-[#56585D]" aria-hidden="true">·</span>
                      <Link
                        to="/register"
                        className="text-[#5E725F] transition-colors hover:text-[#4D5E4E]"
                      >
                        {t('front.card.newRegister')}
                      </Link>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default FrontPage
