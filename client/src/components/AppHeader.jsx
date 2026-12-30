import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../api'
import { clearFavorites, loadFavorites } from '../favorites'
import { GAMES } from '../gamesList'
import { useLanguage } from '../LanguageContext'
import { isSoundMuted, onSoundMuteChange, toggleSoundMuted } from '../sounds'
import { getCurrentUserId, migrateLegacyUserStorage } from '../userStorage'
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

function AppHeader({ gameHeader }) {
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
  const userMenuRef = useRef(null)
  const userMenuButtonRef = useRef(null)
  const suppressUserMenuFocusRef = useRef(false)
  const loggedIn = Boolean(getToken())
  const userId = loggedIn ? getCurrentUserId() : null
  const isGame = pathname.startsWith('/games/')

  useEffect(() => onSoundMuteChange(setMuted), [])

  // Reset all account-scoped UI state before paint whenever the signed-in account changes.
  useLayoutEffect(() => {
    setFavorites(userId ? loadFavorites() : [])
    setUser(null)
    setUserMenuOpen(false)
    setFavOpen(false)
    setMenuOpen(false)
    setConfirmExit(false)
    setConfirmLogout(false)
    setConfirmReset(false)
    setPwOpen(false)
    setPwForm({ currentPassword: '', newPassword: '' })
    setPwError('')
    setToast('')
  }, [userId])

  useEffect(() => {
    if (!userMenuOpen) return undefined

    function handlePointerDown(event) {
      if (!userMenuRef.current?.contains(event.target)) setUserMenuOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return
      setUserMenuOpen(false)
      if (document.activeElement !== userMenuButtonRef.current) {
        suppressUserMenuFocusRef.current = true
        userMenuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [userMenuOpen])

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
    if (!loggedIn || !userId) {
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
  }, [loggedIn, userId])

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function doLogout() {
    migrateLegacyUserStorage()
    clearToken()
    setUser(null)
    setFavorites([])
    setUserMenuOpen(false)
    setFavOpen(false)
    setMenuOpen(false)
    setConfirmExit(false)
    setConfirmLogout(false)
    setConfirmReset(false)
    setPwOpen(false)
    setPwForm({ currentPassword: '', newPassword: '' })
    setPwError('')
    setToast('')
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
      clearFavorites()
      setFavorites([])
      window.dispatchEvent(new Event('stillpoint-favorites-changed'))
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
      className="np-header-brand inline-flex min-h-[44px] items-center gap-2 text-lg font-bold text-[#3A2382]"
    >
      <Logo className="h-9 w-9 shrink-0" />
      <span>{t('app.name')}</span>
    </Link>
  )

  const navLinkClass = (active) =>
    active
      ? 'inline-flex h-[40px] min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl bg-[#EAE1FF] px-3.5 py-2 text-sm font-semibold text-[#3A2382] transition-colors duration-200'
      : 'inline-flex h-[40px] min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium text-[#3A2382] transition-colors duration-200 hover:bg-[#F0EAFE] hover:text-[#3A2382]'

  const activeUser = user && String(user.id) === String(userId) ? user : null
  const initial = activeUser?.name ? activeUser.name.trim().charAt(0).toUpperCase() : 'U'

  // Inside games: Exit (with confirmation modal) and म/EN
  if (isGame) {
    return (
      <>
        <header className={`np-header game-header mb-3 ${scrolled ? 'np-header-scrolled' : ''}`}>
          <div className="np-header-inner game-header-inner">
            <button
              type="button"
              onClick={() => setConfirmExit(true)}
              className="game-header-exit inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full text-lg leading-none" aria-hidden="true">×</span>
              <span>{t('game.exit')}</span>
            </button>
            <div className="game-header-meta">
              <span className="game-header-title">{gameHeader?.title || t('app.name')}</span>
              <div className="game-header-stats">
                <div className="game-header-stat">
                  <span>{gameHeader?.roundLabel || t('revArrow.trial')}</span>
                  <strong>{gameHeader?.round ?? '—'}</strong>
                </div>
                <div className="game-header-stat">
                  <span>{gameHeader?.scoreLabel || t('revArrow.score')}</span>
                  <strong>{gameHeader?.score ?? '—'}</strong>
                </div>
              </div>
            </div>
            <div className="game-header-controls">
              <button
                type="button"
                data-mute-toggle="true"
                onClick={() => toggleSoundMuted()}
                aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
                aria-pressed={muted}
                className="game-header-sound inline-flex h-[40px] w-[40px] items-center justify-center rounded-xl border text-base transition"
              >
                {muted ? '🔇' : '🔊'}
              </button>
              <div className="game-header-language">
                <LanguageToggle />
              </div>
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
  const renderHeaderControls = (placement) => (
    <div className={`np-header-actions np-header-actions-${placement}`}>
      {loggedIn && (
        <div
          className="np-header-favorites relative"
          onMouseEnter={() => setFavOpen(true)}
          onMouseLeave={() => setFavOpen(false)}
        >
          <button
            type="button"
            aria-expanded={favOpen}
            aria-label={t('home.favorites')}
            onClick={() => setFavOpen((prev) => !prev)}
            className="np-header-square-control rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-sm font-semibold text-[#3A2382] transition hover:bg-[#F0EAFE]"
          >
            <span className="text-[#D45D49]" aria-hidden="true">♥</span>
            {favorites.length > 0 && <span className="text-[10px] font-bold">{favorites.length}</span>}
          </button>

          {favOpen && (
            <div className="absolute right-0 top-full z-50 w-52 pt-1.5">
              <div className="np-card bg-white/95 p-2 text-left text-[#2F3033] shadow-xl">
                <p className="px-2 py-1 text-xs font-bold text-[#B54B4B]">
                  ♥ {t('home.favorites')}
                </p>
                {favorites.length === 0 ? (
                  <p className="px-2 py-2 text-xs text-[#56585D]">{t('home.favEmpty')}</p>
                ) : (
                  <div className="mt-1 space-y-1">
                    {favorites.map((id) => {
                      const game = GAMES.find((item) => item.id === id)
                      if (!game) return null
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setFavOpen(false)
                            setMenuOpen(false)
                            scrollToTop()
                            navigate(game.to)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold hover:bg-[#EEE8F2]"
                        >
                          <span aria-hidden="true">▶</span>
                          <span className="truncate">{t(game.label)}</span>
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

      {!loggedIn && (
        <>
          <button
            type="button"
            data-mute-toggle="true"
            onClick={() => toggleSoundMuted()}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            aria-pressed={muted}
            className="np-header-square-control rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-base text-[#3A2382] transition hover:bg-[#F0EAFE]"
          >
            {muted ? '🔇' : '🔊'}
          </button>
          <div className="np-header-language">
            <LanguageToggle />
          </div>
        </>
      )}

      {loggedIn && (
        <div className="np-header-user-controls">
          <div
            ref={userMenuRef}
            className="relative"
            onMouseEnter={() => setUserMenuOpen(true)}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) {
                setUserMenuOpen(false)
              }
            }}
            onFocusCapture={() => {
              if (suppressUserMenuFocusRef.current) {
                suppressUserMenuFocusRef.current = false
                return
              }
              setUserMenuOpen(true)
            }}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setUserMenuOpen(false)
              }
            }}
          >
            <button
              ref={userMenuButtonRef}
              type="button"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              aria-controls="np-profile-menu"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="np-header-user-button rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-sm font-semibold text-[#30283D] transition hover:bg-[#F0EAFE]"
            >
              <span className="np-header-avatar">{initial}</span>
              <span className="max-w-[96px] truncate">{activeUser?.name || '...'}</span>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full z-50 w-52 pt-1.5">
                <div id="np-profile-menu" className="np-card bg-white/95 p-1.5 text-left text-[#2F3033] shadow-xl">
                  <p className="truncate px-3 py-1.5 text-xs font-medium text-[#56585D]">
                    @{activeUser?.username}
                  </p>
                  <div className="my-1 border-y border-[#E8E2ED] py-1">
                    <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-2">
                      <span className="text-sm font-semibold">Sound</span>
                      <button
                        type="button"
                        data-mute-toggle="true"
                        onClick={() => toggleSoundMuted()}
                        aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
                        aria-pressed={muted}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4D9FC] bg-[#FFFDF9] text-base text-[#3A2382] hover:bg-[#F0EAFE]"
                      >
                        {muted ? '🔇' : '🔊'}
                      </button>
                    </div>
                    <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-2">
                      <span className="text-sm font-semibold">Language</span>
                      <LanguageToggle />
                    </div>
                  </div>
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
            className="np-header-square-control rounded-xl border border-[#E4D9FC] bg-[#EEF3E9] text-[#3F7A52] transition hover:bg-[#DFE9D9]"
          >
            <RunningExitIcon className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  )

  return (
    <>
      <header className={`np-header ${scrolled ? 'np-header-scrolled' : ''}`}>
        <div className="np-header-inner">
          {brand}
          <nav aria-label={t('app.name')} className="np-header-links">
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
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="np-header-menu-toggle rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] text-base font-bold text-[#3A2382]"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
          {renderHeaderControls('top')}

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
                {renderHeaderControls('menu')}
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
