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
    /* Sticky on every size: translucent blur surface with a soft bottom
       shadow and no border. Pages add their own padding above content. */
    <header className="np-header -mx-5 px-5 pb-3 pt-3">
      {/* Phone: compact single row (unchanged layout). */}
      <div className="flex flex-wrap items-center justify-between gap-3 lg:hidden">
        {brand}
        {controls}
      </div>

      {/* Desktop: top navigation bar. */}
      <div className="hidden items-center justify-between gap-6 lg:flex">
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
      </div>
    </header>
  )
}

export default AppHeader
