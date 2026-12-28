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
    <main className="min-h-dvh px-4 pb-8 pt-1 text-[#30283D] sm:px-6">
      <div className="mx-auto w-full max-w-[1140px]">
        <AppHeader onInfoOpenChange={setInfoOpen} />

        <div className="tc-page-enter mx-auto mt-4 flex w-full max-w-[540px] flex-col">
          <div className="mb-3 text-center">
            <h1 className="text-xl font-bold text-[#30283D] sm:text-2xl">
              Take a moment for yourself.
            </h1>
            <p className="mt-0.5 text-sm text-[#746F80]">
              Slow down, relax and breathe.
            </p>
          </div>

          {completed === null ? (
            <BreathingPause
              key={round}
              eyebrow={t('breathing.page.eyebrow')}
              hint={t('breathing.page.hint')}
              paused={infoOpen}
              inline
              onDone={(didComplete) => setCompleted(didComplete)}
            />
          ) : (
            <section
              className="rounded-[24px] border border-[#E4D9FC]/80 bg-[#FFFDF9] p-6 text-center sm:p-8"
              style={{ boxShadow: '0 8px 30px rgba(58, 35, 130, 0.06)' }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#3F7A52]">
                {t('breathing.page.eyebrow')}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#30283D]">
                {completed ? t('breathing.page.doneTitle') : t('breathing.page.pausedTitle')}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#746F80]">
                {completed ? t('breathing.page.doneText') : t('breathing.page.pausedText')}
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                {nextGame && (
                  <button
                    type="button"
                    onClick={() => navigate(nextGame.to)}
                    className="np-btn np-btn-primary px-5 py-2.5 text-sm font-bold"
                  >
                    {t('breathing.page.goTo', { game: t(nextGame.name) })}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCompleted(null)
                    setRound((current) => current + 1)
                  }}
                  className={nextGame ? 'np-btn px-5 py-2.5 text-sm' : 'np-btn np-btn-primary px-5 py-2.5 text-sm font-bold'}
                >
                  {t('breathing.page.breatheAgain')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="np-btn px-5 py-2.5 text-sm"
                >
                  {t('common.backToHome')}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}

export default Breathing
