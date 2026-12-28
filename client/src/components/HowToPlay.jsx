import { createPortal } from 'react-dom'
import { useLanguage } from '../LanguageContext'
import { AREA_COLORS } from './Accents'
import useBodyScrollLock from './useBodyScrollLock'

function readableTextColor(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16) / 255)
  const linear = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ))
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
  return 1.05 / (luminance + 0.05) >= 4.5 ? '#FFFFFF' : '#17151A'
}

function HowToPlay({
  area,
  accent,
  eyebrow,
  titleKey,
  stepKeys,
  demo,
  onStart,
  onClose,
  startLabelKey = 'game.start',
}) {
  const { t } = useLanguage()
  const color = accent || AREA_COLORS[area] || AREA_COLORS.focus
  const accentText = readableTextColor(color)
  useBodyScrollLock()

  return createPortal((
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-play-title"
      className="game-how-overlay tc-page-enter fixed inset-0 z-[110] flex items-center justify-center overflow-hidden p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <section className="np-card game-how-card relative w-full max-w-lg p-0 text-left">
        <header
          className="game-how-header relative px-5 pb-5 pt-6 sm:px-7 sm:pb-6 sm:pt-7"
          style={{
            background: `linear-gradient(120deg, color-mix(in srgb, ${color} 28%, #FFFFFF), color-mix(in srgb, ${color} 12%, #FFFFFF))`,
            borderBottomColor: color,
          }}
        >
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="game-how-close absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full"
              aria-label="Close"
            >
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          )}

          <h1
            id="how-to-play-title"
            className="game-how-game-name pr-12 font-bold tracking-tight"
            style={{ color, fontSize: 'clamp(1.8rem, 5vw, 2.5rem)' }}
          >
            {eyebrow}
          </h1>
          <p className="mt-1 text-base font-extrabold text-[#30283D]">{t('how.title')}</p>
          <p className="mt-1 text-sm leading-6 text-[#433D4C] sm:text-base">{t(titleKey)}</p>
        </header>

        <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
          <ol className="space-y-2.5 sm:space-y-3">
            {stepKeys.map((key, index) => (
              <li
                key={key}
                className="game-how-step flex items-center gap-3 rounded-xl px-3 py-2.5"
                style={{
                  borderColor: `color-mix(in srgb, ${color} 24%, #FFFFFF)`,
                  backgroundColor: `color-mix(in srgb, ${color} 5%, #FFFFFF)`,
                }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-extrabold shadow-sm"
                  style={{ backgroundColor: color, color: accentText }}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="text-sm leading-6 text-[#433D4C] sm:text-base">{t(key)}</span>
              </li>
            ))}
          </ol>

          {demo && <div className="mt-3">{demo}</div>}

          <button
            type="button"
            onClick={onStart}
            className="game-how-start np-btn mt-5 min-h-[56px] w-full px-4 py-3.5 text-lg font-extrabold"
            style={{ backgroundColor: color, borderColor: color, color: accentText }}
          >
            {t(startLabelKey)}
          </button>
        </div>
      </section>
    </div>
  ), document.body)
}

export default HowToPlay
