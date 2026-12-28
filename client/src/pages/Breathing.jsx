import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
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
          <section className="mt-8 rounded-2xl border border-[#B9C3D8] bg-[#DCE3F0] p-6 text-center text-[#2B2F45] shadow-[-8px_-8px_16px_#F4F7FD,8px_8px_16px_#B9C3D8] sm:p-8">
            <p className="text-sm font-semibold text-[#5B4BCF]">{t('breathing.page.eyebrow')}</p>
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
