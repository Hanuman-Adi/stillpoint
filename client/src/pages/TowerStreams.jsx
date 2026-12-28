import { useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import { TowerStreamsDemo } from '../components/GameDemos'
import HowToPlay from '../components/HowToPlay'
import { useLanguage } from '../LanguageContext'

function TowerStreams() {
  const { t } = useLanguage()
  const [started, setStarted] = useState(false)

  return (
    <main className="flex h-[100dvh] flex-col overflow-hidden bg-[#DCE3F0] px-5 py-4 text-[#2B2F45] sm:py-6">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col lg:max-w-5xl">
        <AppHeader researchId="tower-streams" />

        <div className="mt-3 flex items-center">
          <Link
            to="/home"
            className="np-btn px-3.5 py-2 text-sm"
          >
            <span aria-hidden="true">←</span> {t('tower.back')}
          </Link>
        </div>

        {started ? (
          <div className="np-card mt-3 min-h-0 flex-1 overflow-hidden">
            <iframe
              src="/tower/index.html?embed=1"
              title={t('tower.iframeTitle')}
              className="block h-full w-full border-0"
            />
          </div>
        ) : (
          <HowToPlay
            area="focus"
            eyebrow="Tower Streams"
            titleKey="tower.intro"
            stepKeys={['tower.how.1', 'tower.how.2', 'tower.how.3']}
            demo={<TowerStreamsDemo />}
            onStart={() => setStarted(true)}
          />
        )}
      </div>
    </main>
  )
}

export default TowerStreams
