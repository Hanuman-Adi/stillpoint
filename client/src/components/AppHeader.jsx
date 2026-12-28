import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import { useLanguage } from '../LanguageContext'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'
import ResearchInfoButton from './ResearchInfoButton'

const NAV_LINKS = [
  { to: '/home', key: 'nav.home' },
  { to: '/dashboard', key: 'nav.dashboard' },
  { to: '/research', key: 'nav.research' },
]

function AppHeader({ researchId, onInfoOpenChange }) {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { pathname } = useLocation()

  function handleLogout() {
    clearToken()
    navigate('/', { replace: true })
  }

  const brand = (
    <Link
      to="/home"
      className="inline-flex items-center gap-2 text-base font-semibold text-[#2B2F45] transition hover:text-[#5B4BCF]"
    >
      <Logo className="h-8 w-8" />
      <span>{t('app.name')}</span>
    </Link>
  )

  const controls = (
    <div className="flex items-center gap-2">
      <LanguageToggle />
      {researchId && (
        <ResearchInfoButton sectionId={researchId} onOpenChange={onInfoOpenChange} />
      )}
      <button
        type="button"
        onClick={handleLogout}
        className="np-btn px-3 py-2 text-sm"
      >
        {t('header.logout')}
      </button>
    </div>
  )

  return (
    <>
      {/* Phone: compact single row (unchanged layout). */}
      <header className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
        {brand}
        {controls}
      </header>

      {/* Desktop: top navigation bar. */}
      <header className="np-inset mt-2 hidden items-center justify-between gap-6 px-6 py-3 lg:flex">
        {brand}
        <nav aria-label="Stillpoint" className="flex items-center gap-2">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.to ||
              (link.to !== '/' && pathname.startsWith(`${link.to}/`))
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`np-btn px-4 py-2 text-sm ${active ? 'np-btn--on' : ''}`}
              >
                {t(link.key)}
              </Link>
            )
          })}
        </nav>
        {controls}
      </header>
    </>
  )
}

export default AppHeader
