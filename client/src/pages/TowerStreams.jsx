import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'

function TowerStreams() {
  const { t } = useLanguage()

  return (
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#DCE3F0] px-5 py-4 text-[#2B2F45] sm:py-6">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col lg:max-w-5xl">
        <AppHeader researchId="tower-streams" />

        <div className="mt-3 flex items-center">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-3.5 py-2 text-sm font-medium text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
          >
            <span aria-hidden="true">←</span> {t('tower.back')}
          </Link>
        </div>

        <div className="mt-3 min-h-0 flex-1 overflow-hidden rounded-2xl border border-[#B9C3D8] bg-[#DCE3F0] shadow-[-8px_-8px_16px_#F4F7FD,8px_8px_16px_#B9C3D8]">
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
