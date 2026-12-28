import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import { loadFavorites } from '../favorites'
import { GAMES } from '../gamesList'
import { useLanguage } from '../LanguageContext'
import { isSoundMuted, onSoundMuteChange, toggleSoundMuted } from '../sounds'
import ConfirmModal from './ConfirmModal'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'
import Toast from './Toast'

const LOGGED_IN_LINKS = [
  { to: '/home', key: 'nav.home' },
  { to: '/breathing', key: 'nav.breathing' },
  { to: '/share', key: 'nav.share' },
  { to: '/dashboard', key: 'nav.dashboard' },
  { to: '/research', key: 'nav.research' },
]

const LOGGED_OUT_LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/login', key: 'front.logIn' },
  { to: '/register', key: 'nav.register' },
  { to: '/share', key: 'nav.share' },
]

function RunningExitIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="10" cy="4.5" r="2" />
      <path d="M5 11l3-2 3 1 2 3" />
      <path d="M10 10l-2 5-3 4" />
      <path d="M9.5 14l3.5 2 1 4" />
      <path d="M16 12h5m0 0l-2.5-2.5M21 12l-2.5 2.5" />
    </svg>
  )
}

function AppHeader() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [favOpen, setFavOpen] = useState(false)
  const [favorites, setFavorites] = useState(() => loadFavorites())
  const [muted, setMuted] = useState(() => isSoundMuted())
  const [user, setUser] = useState(null)
  const [confirmExit, setConfirmExit] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })
  const [pwError, setPwError] = useState('')
  const [toast, setToast] = useState('')
  const loggedIn = Boolean(getToken())
  const isGame = pathname.startsWith('/games/')

  useEffect(() => onSoundMuteChange(setMuted), [])

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 8)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    const refresh = () => setFavorites(loadFavorites())
    window.addEventListener('storage', refresh)
    window.addEventListener('stillpoint-favorites-changed', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('stillpoint-favorites-changed', refresh)
    }
  }, [])

  useEffect(() => {
    if (!loggedIn) {
      setUser(null)
      return undefined
    }
    let cancelled = false
    api('/api/me', { headers: { Authorization: `Bearer ${getToken()}` } })
      .then((data) => {
        if (!cancelled) setUser(data.user)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [loggedIn, pathname])

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function doLogout() {
    clearToken()
    setConfirmLogout(false)
    setMenuOpen(false)
    setUserMenuOpen(false)
    scrollToTop()
    navigate('/', { replace: true })
  }

  async function doResetProgress() {
    setConfirmReset(false)
    setUserMenuOpen(false)
    try {
      await api('/api/reset-progress', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
      })
      localStorage.removeItem('stillpoint_favorites')
      setToast(t('account.resetDone'))
      navigate('/choose-skill', { replace: true })
    } catch (err) {
      setToast(err.message)
    }
  }

  async function submitPassword(event) {
    event.preventDefault()
    setPwError('')
    try {
      await api('/api/change-password', {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(pwForm),
      })
      setPwOpen(false)
      setPwForm({ currentPassword: '', newPassword: '' })
      setToast(t('account.passwordUpdated'))
    } catch (err) {
      setPwError(err.message)
    }
  }

  function isActive(to) {
    if (to === '/') return pathname === '/'
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  const brand = (
    <Link
      to={loggedIn ? '/home' : '/'}
      onClick={() => {
        setMenuOpen(false)
        scrollToTop()
      }}
      className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-bold text-[#3A2382]"
    >
      <Logo className="h-9 w-9 shrink-0" />
      <span>{t('app.name')}</span>
    </Link>
  )

  const navLinkClass = (active) =>
    active
      ? 'inline-flex min-h-[40px] min-w-[4.75rem] items-center justify-center whitespace-nowrap rounded-xl bg-[#EAE1FF] px-3.5 py-1.5 text-sm font-semibold text-[#3A2382] transition-colors duration-200'
      : 'inline-flex min-h-[40px] min-w-[4.75rem] items-center justify-center whitespace-nowrap rounded-xl px-3.5 py-1.5 text-sm font-medium text-[#3A2382] transition-colors duration-200 hover:bg-[#F0EAFE] hover:text-[#3A2382]'

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U'

  // Inside games: Exit (with confirmation modal) and म/EN
  if (isGame) {
    return (
      <>
        <header className={`np-header game-header mb-3 px-4 py-2 ${scrolled ? 'np-header-scrolled' : ''}`}>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setConfirmExit(true)}
              className="game-header-exit inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full text-lg leading-none" aria-hidden="true">×</span>
              <span>{t('game.exit')}</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-mute-toggle="true"
                onClick={() => toggleSoundMuted()}
                aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
                aria-pressed={muted}
                className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-base text-[#3A2382] transition hover:bg-[#F0EAFE]"
              >
                {muted ? '🔇' : '🔊'}
              </button>
              <LanguageToggle />
            </div>
          </div>
        </header>
        <ConfirmModal
          open={confirmExit}
          title={t('confirm.exitTitle')}
          message={t('confirm.exitMsg')}
          confirmLabel={t('game.exit')}
          cancelLabel={t('confirm.stay')}
          danger
          onCancel={() => setConfirmExit(false)}
          onConfirm={() => {
            setConfirmExit(false)
            scrollToTop()
            navigate('/home')
          }}
        />
      </>
    )
  }

  const links = loggedIn ? LOGGED_IN_LINKS : LOGGED_OUT_LINKS

  return (
    <>
      <header className={`np-header px-4 py-2 ${scrolled ? 'np-header-scrolled' : ''}`}>
        <div className="hidden items-center justify-between gap-3 lg:flex">
          {brand}
          <nav aria-label={t('app.name')} className="flex items-center gap-1">
            {links.map((link) => {
              const active = isActive(link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={scrollToTop}
                  aria-current={active ? 'page' : undefined}
                  className={navLinkClass(active)}
                >
                  {t(link.key)}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            {loggedIn && (
              <div
                className="relative"
                onMouseEnter={() => setFavOpen(true)}
                onMouseLeave={() => setFavOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={favOpen}
                  aria-label={t('home.favorites')}
                  onClick={() => setFavOpen((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] px-2.5 py-1 text-sm font-semibold text-[#3A2382] transition hover:bg-[#F0EAFE]"
                >
                  <span className="text-[#D45D49]" aria-hidden="true">♥</span>
                  {favorites.length > 0 && (
                    <span className="text-xs font-bold">{favorites.length}</span>
                  )}
                </button>

                {favOpen && (
                  <div className="absolute right-0 top-full z-50 w-52 pt-1.5">
                    <div className="np-card bg-white/95 p-2 text-left text-[#2F3033] shadow-xl">
                      <p className="px-2 py-1 text-xs font-bold text-[#B54B4B]">
                        ♥ {t('home.favorites')}
                      </p>
                      {favorites.length === 0 ? (
                        <p className="px-2 py-2 text-xs text-[#56585D]">
                          {t('home.favEmpty')}
                        </p>
                      ) : (
                        <div className="mt-1 space-y-1">
                          {favorites.map((id) => {
                            const g = GAMES.find((item) => item.id === id)
                            if (!g) return null
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  setFavOpen(false)
                                  scrollToTop()
                                  navigate(g.to)
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold hover:bg-[#EEE8F2]"
                              >
                                <span aria-hidden="true">▶</span>
                                <span className="truncate">{t(g.label)}</span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            <button
              type="button"
              data-mute-toggle="true"
              onClick={() => toggleSoundMuted()}
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
              aria-pressed={muted}
              className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-base text-[#3A2382] transition hover:bg-[#F0EAFE]"
            >
              {muted ? '🔇' : '🔊'}
            </button>
            <LanguageToggle />
            {loggedIn && (
              <div className="flex items-center gap-1.5">
                <div
                  className="relative"
                  onMouseEnter={() => setUserMenuOpen(true)}
                  onMouseLeave={() => setUserMenuOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={userMenuOpen}
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] px-2.5 py-1 text-sm font-semibold text-[#30283D] transition hover:bg-[#F0EAFE]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0EAFE] text-xs font-bold text-[#3A2382]">
                      {initial}
                    </span>
                    <span className="max-w-[96px] truncate">{user?.name || '...'}</span>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full z-50 w-52 pt-1.5">
                      <div className="np-card bg-white/95 p-1.5 text-left text-[#2F3033] shadow-xl">
                        <p className="truncate px-3 py-1.5 text-xs font-medium text-[#56585D]">
                          @{user?.username}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false)
                            setPwError('')
                            setPwOpen(true)
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-[#EEE8F2]"
                        >
                          {t('account.changePassword')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false)
                            setConfirmReset(true)
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#8B2E2E] hover:bg-[#FDF0F0]"
                        >
                          {t('account.resetProgress')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false)
                            setConfirmLogout(true)
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#5E725F] hover:bg-[#E6EEE7]"
                        >
                          {t('header.logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  title={t('header.logout')}
                  aria-label={t('header.logout')}
                  onClick={() => setConfirmLogout(true)}
                  className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border border-[#E4D9FC] bg-[#EEF3E9] text-[#3F7A52] transition hover:bg-[#DFE9D9]"
                >
                  <RunningExitIcon className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>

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
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-base font-bold text-[#3A2382]"
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>
          </div>

          {menuOpen && (
            <nav
              aria-label={t('app.name')}
              className="np-mobile-menu flex flex-col gap-1.5"
            >
              {links.map((link) => {
                const active = isActive(link.to)
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => {
                      setMenuOpen(false)
                      scrollToTop()
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`${navLinkClass(active)} w-full justify-start`}
                  >
                    {t(link.key)}
                  </Link>
                )
              })}
              {loggedIn && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setPwOpen(true)
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-start rounded-xl bg-[#F0EAFE] px-4 py-2 text-sm font-semibold text-[#3A2382]"
                  >
                    {t('account.changePassword')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setConfirmReset(true)
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-start rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-[#FFD7D7]"
                  >
                    {t('account.resetProgress')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setConfirmLogout(true)
                    }}
                    className="mt-1 inline-flex min-h-[44px] w-full items-center gap-2 rounded-xl bg-[#3F7A52] px-4 py-2 text-sm font-semibold text-white"
                  >
                    <RunningExitIcon className="h-4 w-4" />
                    {t('header.logout')}
                  </button>
                </>
              )}
            </nav>
          )}
        </div>
      </header>

      <ConfirmModal
        open={confirmLogout}
        title={t('confirm.logoutTitle')}
        message={t('confirm.logoutMsg')}
        confirmLabel={t('header.logout')}
        cancelLabel={t('confirm.stay')}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={doLogout}
      />

      <ConfirmModal
        open={confirmReset}
        title={t('confirm.resetTitle')}
        message={t('confirm.resetMsg')}
        confirmLabel={t('account.resetProgress')}
        cancelLabel={t('confirm.stay')}
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={doResetProgress}
      />

      {pwOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2F3033]/40 p-4 backdrop-blur-[2px]"
          onClick={() => setPwOpen(false)}
        >
          <form
            onSubmit={submitPassword}
            onClick={(e) => e.stopPropagation()}
            className="np-card tc-page-enter w-full max-w-sm bg-white/95 p-5 sm:p-6"
          >
            <h2 className="text-xl font-bold text-[#2F3033]">{t('account.changePassword')}</h2>
            {pwError && (
              <p role="alert" className="mt-3 rounded-lg bg-[#FDF0F0] px-3 py-2 text-xs text-[#8B2E2E]">
                {pwError}
              </p>
            )}
            <label className="mt-4 block text-sm font-medium text-[#2F3033]">
              {t('account.currentPassword')}
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="mt-1 w-full px-3 py-2"
              />
            </label>
            <label className="mt-3 block text-sm font-medium text-[#2F3033]">
              {t('account.newPassword')}
              <input
                type="password"
                required
                minLength={4}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="mt-1 w-full px-3 py-2"
              />
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPwOpen(false)} className="np-btn px-4 py-2 text-sm">
                {t('confirm.stay')}
              </button>
              <button type="submit" className="np-btn np-btn-primary px-4 py-2 text-sm">
                {t('account.save')}
              </button>
            </div>
          </form>
        </div>
      )}

      <Toast message={toast} onDone={() => setToast('')} />
    </>
  )
}

export default AppHeader
