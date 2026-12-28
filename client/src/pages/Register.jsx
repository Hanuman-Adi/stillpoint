import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, saveToken } from '../api'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'

const inputClass =
  'mt-1.5 w-full rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-3.5 py-2.5 text-base text-[#2B2F45] placeholder-[#8A90AC] outline-none transition focus:border-[#5B4BCF] focus:ring-2 focus:ring-[#5B4BCF]/20'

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
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45]">
      <header className="np-header -mx-5 mb-6 flex items-center justify-between gap-4 px-5 pb-3 pt-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-base font-semibold text-[#2B2F45]"
        >
          <Logo className="h-8 w-8" />
          <span>{t('app.name')}</span>
        </Link>
        <LanguageToggle />
      </header>

      <div className="mx-auto flex w-full max-w-sm min-h-[60vh] items-center">
        <form
          onSubmit={handleSubmit}
          className="w-full rounded-2xl border border-[#B9C3D8] bg-[#DCE3F0] p-6 text-[#2B2F45] shadow-[-8px_-8px_16px_#F4F7FD,8px_8px_16px_#B9C3D8] sm:p-8"
        >
          <h1 className="text-2xl font-semibold text-[#2B2F45]">{t('register.title')}</h1>
          <p className="mt-1 text-sm text-[#565C7E]">{t('register.subtitle')}</p>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#E3B8B8] bg-[#FDF0F0] px-3 py-2 text-sm text-[#8B2E2E]"
            >
              {error}
            </p>
          )}

          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-[#2B2F45]">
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

            <label className="block text-sm font-medium text-[#2B2F45]">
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

            <label className="block text-sm font-medium text-[#2B2F45]">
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
            className="mt-6 w-full rounded-xl bg-[#5B4BCF] px-4 py-3 font-semibold text-white transition hover:bg-[#4A3CB8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t('register.submitting') : t('register.submit')}
          </button>

          <p className="mt-5 text-center text-sm text-[#565C7E]">
            {t('register.haveAccount')}{' '}
            <Link
              to="/login"
              className="font-medium text-[#5B4BCF] transition hover:text-[#4A3CB8]"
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
