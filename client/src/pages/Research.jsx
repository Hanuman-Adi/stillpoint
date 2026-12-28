import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'
import { RESEARCH_DISCLAIMER_KEY, RESEARCH_SECTIONS } from '../researchContent'

// Offline stylized SVG avatars representing the research area / pioneer (no external images).
function ResearchAvatar({ id }) {
  const styles = {
    'colour-focus': { bg: '#E6EEE7', fg: '#5E725F', label: 'JS' },
    'pattern-recall': { bg: '#EEE8F2', fg: '#6F5B7E', label: 'MP' },
    'calm-math': { bg: '#F2D8C9', fg: '#8C5332', label: 'CM' },
    'tower-streams': { bg: '#E6EEE7', fg: '#4D5E4E', label: 'TS' },
    breathing: { bg: '#EEE8F2', fg: '#5C4A6A', label: 'GF' },
  }
  const s = styles[id] || { bg: '#EEE8F2', fg: '#6F5B7E', label: 'SR' }

  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0 rounded-full" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill={s.bg} />
      <circle cx="24" cy="17" r="7.5" fill={s.fg} opacity="0.9" />
      <path d="M10 40 C12 30, 36 30, 38 40" fill={s.fg} opacity="0.85" />
      <text x="24" y="42" textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">
        {s.label}
      </text>
    </svg>
  )
}

function Research() {
  const { t } = useLanguage()

  return (
    <main className="min-h-dvh px-4 pb-10 pt-2 text-[#2F3033] sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <section className="np-card tc-page-enter mt-3 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[var(--tc-plum)]">{t('research.eyebrow')}</p>
              <h1 className="mt-1 text-2xl font-bold text-[var(--tc-charcoal)] sm:text-3xl">
                {t('research.title')}
              </h1>
              <p className="mt-1 text-sm text-[var(--tc-muted)]">{t('research.subtitle')}</p>
            </div>
            <p className="max-w-sm rounded-xl border border-[#FFB84D]/80 bg-[#FFF9EE]/90 px-3.5 py-2 text-xs leading-5 text-[var(--tc-charcoal)]">
              {t(RESEARCH_DISCLAIMER_KEY)}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {RESEARCH_SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="np-inset flex gap-3.5 scroll-mt-20 p-4 transition hover:bg-white/75"
              >
                <ResearchAvatar id={section.id} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-[var(--tc-charcoal)]">
                    {t(section.titleKey)}
                  </h2>
                  <div className="mt-1.5 space-y-1 text-sm leading-6 text-[var(--tc-muted)]">
                    {section.paragraphKeys.map((key) => (
                      <p key={key}>{t(key)}</p>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default Research
