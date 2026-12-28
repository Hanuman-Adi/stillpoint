import { Link } from 'react-router-dom'
import { getToken } from '../api'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'

const primaryButton =
  'block w-full flex-1 rounded-xl bg-[#2E7D5B] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#25684B]'
const secondaryButton =
  'block w-full flex-1 rounded-xl border border-[#CFE0D5] bg-white px-4 py-3 text-center font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]'

function FrontPage() {
  const { t } = useLanguage()
  const loggedIn = Boolean(getToken())

  return (
    <main className="min-h-screen bg-[#F4F8F4] px-6 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col">
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#18392B]"
          >
            <Logo className="h-9 w-9" />
            <span>{t('app.name')}</span>
          </Link>
          <LanguageToggle />
        </header>

        <section className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <h1 className="text-4xl font-semibold leading-tight text-[#18392B] sm:text-5xl">
            {t('front.title')}
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-base leading-7 text-[#5E7A6B]">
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
