import { Link, useNavigate } from 'react-router-dom'
import { clearToken } from '../api'
import { useLanguage } from '../LanguageContext'
import LanguageToggle from './LanguageToggle'
import Logo from './Logo'
import ResearchInfoButton from './ResearchInfoButton'

function AppHeader({ researchId, onInfoOpenChange }) {
  const navigate = useNavigate()
  const { t } = useLanguage()

  function handleLogout() {
    clearToken()
    navigate('/', { replace: true })
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/home"
        className="inline-flex items-center gap-2 text-base font-semibold text-[#18392B] transition hover:text-[#2E7D5B]"
      >
        <Logo className="h-8 w-8" />
        <span>{t('app.name')}</span>
      </Link>
      <div className="flex items-center gap-2">
        <LanguageToggle />
        {researchId && (
          <ResearchInfoButton sectionId={researchId} onOpenChange={onInfoOpenChange} />
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-[#CFE0D5] bg-white px-3 py-2 text-sm font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
        >
          {t('header.logout')}
        </button>
      </div>
    </header>
  )
}

export default AppHeader
