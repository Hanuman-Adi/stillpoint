import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, saveToken } from '../api'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'

const inputClass =
  'mt-1.5 min-h-[44px] w-full px-3.5 py-2.5 text-base outline-none focus:border-[#6F5B7E]'

function Register() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [form, setForm] = useState({ name: '', username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await api('/api/register', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      saveToken(data.token)
      navigate('/home', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-5 pb-12 pt-4 text-[#2F3033] sm:px-8 sm:pt-6">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <div className="mx-auto mt-8 flex min-h-[60vh] w-full max-w-[420px] items-center justify-center">
          <form onSubmit={handleSubmit} className="np-card w-full p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-[#2F3033]">{t('register.title')}</h1>
            <p className="mt-1 text-base text-[#2F3033]">{t('register.subtitle')}</p>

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
              {t('register.name')}
              <input
                type="text"
                required
                autoComplete="name"
                placeholder={t('register.namePlaceholder')}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-[var(--tc-charcoal)]">
              {t('register.username')}
              <input
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t('register.usernamePlaceholder')}
                value={form.username}
                onChange={(event) => setForm({ ...form, username: event.target.value })}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-[var(--tc-charcoal)]">
              {t('register.password')}
              <input
                type="password"
                required
                autoComplete="new-password"
                placeholder={t('register.passwordPlaceholder')}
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
            {loading ? t('register.submitting') : t('register.submit')}
          </button>

          <p className="mt-5 text-center text-sm text-[var(--tc-muted)]">
            {t('register.haveAccount')}{' '}
            <Link
              to="/login"
              className="font-medium text-[var(--tc-plum)] transition hover:text-[#5B4968]"
            >
              {t('register.login')}
            </Link>
          </p>
          </form>
        </div>
      </div>
    </main>
  )
}

export default Register
