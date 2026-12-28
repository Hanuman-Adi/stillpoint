import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clearToken, getToken } from '../api'
import { useLanguage } from '../LanguageContext'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'
import ResearchInfoButton from './ResearchInfoButton'

const LOGGED_IN_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/breathing', label: 'Breathing' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/research', label: 'Research' },
]

const LOGGED_OUT_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/login', label: 'Log in' },
  { to: '/register', label: 'Register' },
]

function AppHeader({ researchId, onInfoOpenChange }) {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const loggedIn = Boolean(getToken())
  const isGame = pathname.startsWith('/games/')

  function handleLogout() {
    clearToken()
    setMenuOpen(false)
    navigate('/', { replace: true })
  }

  function isActive(to) {
    if (to === '/') return pathname === '/'
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  const brand = (
    <Link
      to={loggedIn ? '/home' : '/'}
      className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-bold text-[#3A2E2A]"
    >
      <Logo className="h-9 w-9 shrink-0" />
      <span>{t('app.name')}</span>
    </Link>
  )

  const navLinkClass = (active) =>
    active
      ? 'inline-flex min-h-[44px] items-center rounded-full border-2 border-[#7A5C48] bg-[#F6A623] px-4 py-2 text-sm font-bold text-[#3A2E2A]'
      : 'inline-flex min-h-[44px] items-center rounded-full px-4 py-2 text-sm font-bold text-[#3A2E2A] hover:bg-[#FBDAC2]'

  // Inside games: show Back, optional "i" research popup button, and म/EN only
  if (isGame) {
    return (
      <header className="np-header mb-3 px-4 py-2">
        <div className="flex items-center justify-between gap-2">
          <Link to="/home" className="np-btn px-4 py-2 text-sm">
            <span aria-hidden="true">←</span> {t('tower.back')}
          </Link>
          <div className="flex items-center gap-2">
            {researchId && (
              <ResearchInfoButton sectionId={researchId} onOpenChange={onInfoOpenChange} />
            )}
            <LanguageToggle />
          </div>
        </div>
      </header>
    )
  }

  const links = loggedIn ? LOGGED_IN_LINKS : LOGGED_OUT_LINKS

  return (
    <header className="np-header px-4 py-2">
      {/* Desktop sticky floating glass bar */}
      <div className="hidden items-center justify-between gap-4 lg:flex">
        {brand}
        <nav aria-label={t('app.name')} className="flex items-center gap-1.5">
          {links.map((link) => {
            const active = isActive(link.to)
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={navLinkClass(active)}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          {loggedIn && (
            <button
              type="button"
              onClick={handleLogout}
              className="np-btn np-btn-secondary px-4 py-2 text-sm"
            >
              {t('header.logout')}
            </button>
          )}
        </div>
      </div>

      {/* Phone compact header + collapsible menu */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-2">
          {brand}
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label="Toggle menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D9D4C8] bg-[#FFFFFF] text-base font-bold text-[#2F3033] hover:bg-[#EEE8F2]"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label={t('app.name')}
            className="mt-3 flex flex-col gap-1.5 border-t border-[#D9D4C8] pt-3"
          >
            {links.map((link) => {
              const active = isActive(link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`${navLinkClass(active)} w-full justify-start`}
                >
                  {link.label}
                </Link>
              )
            })}
            {loggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                className="np-btn np-btn-secondary mt-1 w-full justify-start px-4 py-2 text-sm"
              >
                {t('header.logout')}
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export default AppHeader
