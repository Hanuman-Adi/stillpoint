import { Link } from 'react-router-dom'
import { getToken } from '../api'
import { FloatingShapes } from '../components/Accents'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import StreakFlame from '../components/StreakFlame'
import { useLanguage } from '../LanguageContext'

const primaryButton =
  'block w-full flex-1 rounded-xl bg-[#5B4BCF] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#4A3CB8]'
const secondaryButton =
  'block w-full flex-1 rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-4 py-3 text-center font-semibold text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]'

function FrontPage() {
  const { t } = useLanguage()
  const loggedIn = Boolean(getToken())

  return (
    <main className="min-h-screen bg-[#DCE3F0] px-6 py-8 text-[#2B2F45] sm:py-12">
      <FloatingShapes />
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col">
        <header className="np-header -mx-6 mb-4 flex items-center justify-between gap-4 px-6 pb-3 pt-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#2B2F45]"
          >
            <Logo className="h-9 w-9" />
            <span>{t('app.name')}</span>
          </Link>
          <LanguageToggle />
        </header>

        <section className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="np-sway" aria-hidden="true">
            <StreakFlame lit streak={3} />
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-[#2B2F45] sm:text-5xl">
            {t('front.title')}
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-base leading-7 text-[#565C7E]">
            {t('front.subtitle')}
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
            {loggedIn ? (
              <Link to="/home" className={primaryButton}>
                {t('front.goHome')}
              </Link>
            ) : (
              <>
                <Link to="/register" className={primaryButton}>
                  {t('front.getStarted')}
                </Link>
                <Link to="/login" className={secondaryButton}>
                  {t('front.logIn')}
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

export default FrontPage
