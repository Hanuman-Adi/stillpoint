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
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto w-full max-w-md">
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
          <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-center text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
            <p className="text-sm font-semibold text-[#2E7D5B]">{t('breathing.page.eyebrow')}</p>
            <h1 className="mt-3 text-3xl font-semibold text-[#18392B]">
              {completed ? t('breathing.page.doneTitle') : t('breathing.page.pausedTitle')}
            </h1>
            <p className="mt-3 text-base leading-7 text-[#3C5A4B]">
              {completed ? t('breathing.page.doneText') : t('breathing.page.pausedText')}
            </p>

            {nextGame && (
              <button
                type="button"
                onClick={() => navigate(nextGame.to)}
                className="mt-6 w-full rounded-xl bg-[#2E7D5B] px-4 py-3.5 font-semibold text-white transition hover:bg-[#25684B]"
              >
                {t('breathing.page.goTo', { game: t(nextGame.name) })}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/home')}
              className={
                nextGame
                  ? 'mt-3 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-3.5 font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]'
                  : 'mt-6 w-full rounded-xl bg-[#2E7D5B] px-4 py-3.5 font-semibold text-white transition hover:bg-[#25684B]'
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
              className="mt-3 w-full rounded-xl border border-[#CFE0D5] bg-white px-4 py-3.5 font-semibold text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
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
