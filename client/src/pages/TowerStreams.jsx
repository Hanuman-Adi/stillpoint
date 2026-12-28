import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'

function TowerStreams() {
  const { t } = useLanguage()

  return (
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#F4F8F4] px-5 py-4 text-[#18392B] sm:py-6">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col">
        <AppHeader researchId="tower-streams" />

        <div className="mt-3 flex items-center">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0D5] bg-white px-3.5 py-2 text-sm font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
          >
            <span aria-hidden="true">←</span> {t('tower.back')}
          </Link>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-hidden rounded-2xl border border-[#DCE9DF] bg-white shadow-[0_10px_30px_rgba(24,57,43,0.06)]">
          <iframe
            src="/tower/index.html?embed=1"
            title={t('tower.iframeTitle')}
            className="block h-full w-full border-0"
          />
        </div>
      </div>
    </main>
  )
}

export default TowerStreams
