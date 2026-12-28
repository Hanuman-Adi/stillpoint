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
    <main className="min-h-dvh px-4 pb-10 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />
        <div className="tc-breathing-scope tc-page-enter mt-3">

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
            <h1 className="mt-3 text-3xl font-semibold text-[var(--tc-charcoal)]">
              {completed ? t('breathing.page.doneTitle') : t('breathing.page.pausedTitle')}
            </h1>
            <p className="mt-3 text-base leading-7 text-[var(--tc-muted)]">
              {completed ? t('breathing.page.doneText') : t('breathing.page.pausedText')}
            </p>

            {nextGame && (
              <button
                type="button"
                onClick={() => navigate(nextGame.to)}
                className="mt-6 w-full rounded-xl bg-[var(--tc-plum)] px-4 py-3.5 font-semibold text-white transition hover:bg-[var(--tc-plum-deep)]"
              >
                {t('breathing.page.goTo', { game: t(nextGame.name) })}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/home')}
              className={
                nextGame
                  ? 'mt-3 w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-3.5 font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]'
                  : 'mt-6 w-full rounded-xl bg-[var(--tc-plum)] px-4 py-3.5 font-semibold text-white transition hover:bg-[var(--tc-plum-deep)]'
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
              className="mt-3 w-full rounded-xl border border-[var(--tc-border)] bg-[var(--tc-cream)] px-4 py-3.5 font-semibold text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:bg-[var(--tc-lavender)]"
            >
              {t('breathing.page.breatheAgain')}
            </button>
          </section>
        )}
        </div>
      </div>
    </main>
  )
}

export default Breathing
