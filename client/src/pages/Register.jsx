import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, saveToken } from '../api'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'

const inputClass =
  'mt-1.5 w-full rounded-xl border border-[#CFE0D5] bg-white px-3.5 py-2.5 text-base text-[#18392B] placeholder-[#8AA096] outline-none transition focus:border-[#2E7D5B] focus:ring-2 focus:ring-[#2E7D5B]/20'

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
    <main className="flex min-h-screen items-center justify-center bg-[#F4F8F4] px-5 py-10 text-[#18392B]">
      <div className="w-full max-w-sm">
        <header className="mb-4 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#18392B]"
          >
            <Logo className="h-8 w-8" />
            <span>{t('app.name')}</span>
          </Link>
          <LanguageToggle />
        </header>

        <form
          onSubmit={handleSubmit}
          className="w-full rounded-2xl border border-[#DCE9DF] bg-white p-6 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8"
        >
          <h1 className="text-2xl font-semibold text-[#18392B]">{t('register.title')}</h1>
          <p className="mt-1 text-sm text-[#5E7A6B]">{t('register.subtitle')}</p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
            >
              {error}
            </p>
          )}

          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-[#18392B]">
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

            <label className="block text-sm font-medium text-[#18392B]">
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

            <label className="block text-sm font-medium text-[#18392B]">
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
            className="mt-6 w-full rounded-xl bg-[#2E7D5B] px-4 py-3 font-semibold text-white transition hover:bg-[#25684B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t('register.submitting') : t('register.submit')}
          </button>

          <p className="mt-5 text-center text-sm text-[#5E7A6B]">
            {t('register.haveAccount')}{' '}
            <Link
              to="/login"
              className="font-medium text-[#2E7D5B] transition hover:text-[#25684B]"
            >
              {t('register.login')}
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}

export default Register
