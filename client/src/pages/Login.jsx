import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, saveToken } from '../api'
import PlayfulAnimals from '../components/PlayfulAnimals'
import { useLanguage } from '../LanguageContext'
import { clearLegacyUserStorage } from '../userStorage'

const inputClass =
  'mt-1.5 min-h-[44px] w-full px-3.5 py-2.5 text-base outline-none focus:border-[#6F5B7E]'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useLanguage()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await api('/api/login', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      clearLegacyUserStorage()
      saveToken(data.token)
      const from = location.state?.from
      const destination = from?.pathname
        ? `${from.pathname}${from.search || ''}${from.hash || ''}`
        : '/home'
      navigate(destination, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-dvh px-4 pb-12 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">

        <div className="mx-auto mb-14 mt-14 flex min-h-[58vh] w-full max-w-[420px] items-center justify-center sm:mb-8 sm:mt-10">
          <div className="relative w-full">
            <PlayfulAnimals />
            <form
              onSubmit={handleSubmit}
              className="np-card tc-page-enter relative z-10 w-full bg-white/95 p-6 backdrop-blur-sm sm:p-8"
            >
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-[#E0DBD0] bg-[#F7F5EF] p-1">
                <span className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#6F5B7E] px-3 text-sm font-semibold text-white">
                  {t('front.logIn')}
                </span>
                <Link
                  to="/register"
                  className="inline-flex min-h-[38px] items-center justify-center rounded-lg px-3 text-sm font-semibold text-[#56585D] transition-colors hover:bg-white/70 hover:text-[#2F3033]"
                >
                  {t('nav.register')}
                </Link>
              </div>
              <h1 className="text-2xl font-bold text-[#2F3033]">{t('login.welcome')}</h1>
              <p className="mt-1 text-base text-[#56585D]">{t('login.subtitle')}</p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
            >
              {error}
            </p>
          )}

          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-[var(--tc-charcoal)]">
              {t('login.username')}
              <input
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t('login.usernamePlaceholder')}
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-[var(--tc-charcoal)]">
              {t('login.password')}
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder={t('login.passwordPlaceholder')}
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="np-btn np-btn-primary mt-6 w-full px-4 py-3 text-base disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t('login.submitting') : t('login.submit')}
          </button>

          <p className="mt-5 text-center text-sm text-[var(--tc-muted)]">
            {t('login.newHere')}{' '}
            <Link
              to="/register"
              className="font-medium text-[var(--tc-plum)] transition hover:text-[#5B4968]"
            >
              {t('login.createAccount')}
            </Link>
          </p>
          </form>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Login
