import { useLanguage } from '../LanguageContext'
import { AREA_COLORS, AreaBand, CornerAccent } from './Accents'

/* The shared "How to play" card that opens each game:
   3 numbered steps, a small looping SVG demo, then Start. */
function HowToPlay({ area, eyebrow, titleKey, stepKeys, demo, onStart, startLabelKey = 'game.start' }) {
  const { t } = useLanguage()
  const color = AREA_COLORS[area] || AREA_COLORS.focus

  return (
    <section className="np-card relative mt-8 p-6 text-left sm:p-8">
      <AreaBand variant={area} />
      <CornerAccent variant={area} />

      <p className="text-xl font-bold sm:text-2xl" style={{ color }}>
        {eyebrow}
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-[var(--tc-charcoal)]">{t('how.title')}</h1>
      <p className="mt-1 text-base leading-7 text-[var(--tc-muted)]">{t(titleKey)}</p>

      <ol className="mt-5 space-y-4">
        {stepKeys.map((key, index) => (
          <li key={key} className="flex items-start gap-3">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className="pt-0.5 text-base leading-7 text-[var(--tc-muted)]">{t(key)}</span>
          </li>
        ))}
      </ol>

      {demo}

      <button
        type="button"
        onClick={onStart}
        className="np-btn np-btn-primary mt-6 w-full px-4 py-4 text-lg"
      >
        {t(startLabelKey)}
      </button>
    </section>
  )
}

export default HowToPlay
