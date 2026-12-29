import { Link } from 'react-router-dom'
import { getToken } from '../api'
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
      <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
        <circle cx="34" cy="23" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="34" cy="23" r="11" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="34" cy="23" r="4" fill="currentColor" />
        <path d="M5 51 27 29m-9 1 9-1-1 9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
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
      <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
        <path d="M15 7h26M15 49h26M18 8c0 10 3 13 10 20-7 7-10 10-10 20m20-40c0 10-3 13-10 20 7 7 10 10 10 20" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M23 15h10l-5 8-5-8Zm0 26h10l-5-8-5 8Z" fill="currentColor" />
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
      <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
        <path d="M27 12c-2-5-10-4-10 2-6-2-10 4-7 9-5 3-4 10 1 12-2 6 3 11 8 9 2 5 7 5 9 1V14m2-2c2-5 10-4 10 2 6-2 10 4 7 9 5 3 4 10-1 12 2 6-3 11-8 9-2 5-7 5-9 1V14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19 22c4-2 7 1 7 4m-11 5c4-2 8 0 9 4m14-13c-4-2-7 1-7 4m11 5c-4-2-8 0-9 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: 'flexibility',
    titleKey: 'skill.Flexibility',
    lineKey: 'front.card.flexibility.line',
    tint: '#E8E5F4',
    accent: '#685A9F',
    icon: (
      <svg viewBox="0 0 56 56" className="h-14 w-14" aria-hidden="true">
        <path d="M8 19h25c7 0 11 4 11 11v1m0 0-7-7m7 7 7-7M48 38H23c-7 0-11-4-11-11v-1m0 0 7 7m-7-7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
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

        <section className="tc-page-enter mt-6 grid grid-cols-1 items-center gap-8 py-4 sm:mt-8 lg:grid-cols-2 lg:gap-12 lg:py-10">
          <div className="text-center lg:text-left">
            <h1 className="text-[clamp(1.76rem,3.08vw,2.75rem)] font-bold leading-tight text-[#2F3033]">
              {t('front.title')}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[clamp(1.24rem,3vw,1.29rem)] leading-7 text-[#56585D] lg:mx-0">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {SKILL_CARDS.map((card) => (
              <article
                key={card.key}
                className="np-card flex flex-col bg-white/90 p-5 backdrop-blur-sm transition-transform duration-200 hover:-translate-y-1 sm:p-6"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: card.tint, color: card.accent }}
                >
                  {card.icon}
                </div>
                <h2 className="mt-4 text-[clamp(1.24rem,2.4vw,1.29rem)] font-bold text-[#2F3033]">{t(card.titleKey)}</h2>
                <p className="mt-1 flex-1 text-[clamp(1.1rem,2.8vw,1.15rem)] leading-6 text-[#56585D]">{t(card.lineKey)}</p>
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
          <article className="np-card mt-5 flex flex-col gap-4 bg-white/90 p-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-[#3A2382]">
                {t('front.card.share.title')}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-[#56585D]">
                {t('front.card.share.description')}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#6F5B7E]">
                {t('front.card.share.helpNow')}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
              <Link
                to="/share"
                className="np-btn np-btn-primary px-4 py-2.5 text-sm"
              >
                {loggedIn ? t('front.card.share.open') : t('front.card.share.login')}
              </Link>
              {!loggedIn && (
                <Link
                  to="/register"
                  className="np-btn np-btn-secondary px-4 py-2.5 text-sm"
                >
                  {t('nav.register')}
                </Link>
              )}
            </div>
          </article>
        </section>
      </div>
    </main>
  )
}

export default FrontPage
