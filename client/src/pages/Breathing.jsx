import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AreaBand, CornerAccent, FloatingShapes } from '../components/Accents'
import AppHeader from '../components/AppHeader'
import BreathingPause from '../components/BreathingPause'
import { nextGameAfterBreathing } from '../dailyChallenge'
import { useLanguage } from '../LanguageContext'

function Breathing() {
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useLanguage()
  const nextGame = nextGameAfterBreathing(location.state)
  const [round, setRound] = useState(0)
  const [completed, setCompleted] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12">
      <FloatingShapes />
      <div className="mx-auto w-full max-w-md lg:max-w-2xl">
        <AppHeader researchId="breathing" onInfoOpenChange={setInfoOpen} />

        {completed === null ? (
          <BreathingPause
            key={round}
            eyebrow={t('breathing.page.eyebrow')}
            hint={t('breathing.page.hint')}
            paused={infoOpen}
            onDone={(didComplete) => setCompleted(didComplete)}
          />
        ) : (
          <section className="np-card relative mt-8 p-6 text-center sm:p-8">
            <AreaBand variant="breathing" />
            <CornerAccent variant="breathing" />
            <p className="text-sm font-semibold text-[#13868A]">{t('breathing.page.eyebrow')}</p>
            <h1 className="mt-3 text-3xl font-semibold text-[#2B2F45]">
              {completed ? t('breathing.page.doneTitle') : t('breathing.page.pausedTitle')}
            </h1>
            <p className="mt-3 text-base leading-7 text-[#565C7E]">
              {completed ? t('breathing.page.doneText') : t('breathing.page.pausedText')}
            </p>

            {nextGame && (
              <button
                type="button"
                onClick={() => navigate(nextGame.to)}
                className="mt-6 w-full rounded-xl bg-[#5B4BCF] px-4 py-3.5 font-semibold text-white transition hover:bg-[#4A3CB8]"
              >
                {t('breathing.page.goTo', { game: t(nextGame.name) })}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/home')}
              className={
                nextGame
                  ? 'mt-3 w-full rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-4 py-3.5 font-semibold text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]'
                  : 'mt-6 w-full rounded-xl bg-[#5B4BCF] px-4 py-3.5 font-semibold text-white transition hover:bg-[#4A3CB8]'
              }
            >
              {t('common.backToHome')}
            </button>
            <button
              type="button"
              onClick={() => {
                setCompleted(null)
                setRound((current) => current + 1)
              }}
              className="mt-3 w-full rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-4 py-3.5 font-semibold text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
            >
              {t('breathing.page.breatheAgain')}
            </button>
          </section>
        )}
      </div>
    </main>
  )
}

export default Breathing
