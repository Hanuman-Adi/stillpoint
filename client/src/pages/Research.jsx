import AppHeader from '../components/AppHeader'
import { useLanguage } from '../LanguageContext'
import { RESEARCH_DISCLAIMER_KEY, RESEARCH_SECTIONS } from '../researchContent'

function Research() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen px-5 pb-12 pt-4 text-[#2F3033] sm:px-8 sm:pt-6">
      <div className="mx-auto w-full max-w-5xl">
        <AppHeader />

        <section className="np-card mx-auto mt-8 max-w-3xl p-6 sm:p-8">
          <p className="text-sm font-semibold text-[var(--tc-plum)]">{t('research.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--tc-charcoal)] sm:text-4xl">
            {t('research.title')}
          </h1>
          <p className="mt-3 text-base leading-7 text-[var(--tc-muted)]">{t('research.subtitle')}</p>

          <p className="mt-6 rounded-xl border border-[#FFB84D] bg-[var(--tc-white)] p-4 text-sm leading-6 text-[var(--tc-charcoal)]">
            {t(RESEARCH_DISCLAIMER_KEY)}
          </p>

          <nav aria-label={t('research.sectionsLabel')} className="mt-5 flex flex-wrap gap-2">
            {RESEARCH_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-[var(--tc-border)] bg-[var(--tc-cream)] px-3 py-1.5 text-sm font-medium text-[var(--tc-charcoal)] transition hover:border-[var(--tc-plum)] hover:text-[var(--tc-plum)]"
              >
                {t(section.titleKey)}
              </a>
            ))}
          </nav>

          <div className="mt-6 space-y-4">
            {RESEARCH_SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-6 rounded-xl border border-[var(--tc-border)] bg-[var(--tc-white)] p-5"
              >
                <h2 className="text-xl font-semibold text-[var(--tc-charcoal)]">{t(section.titleKey)}</h2>
                <div className="mt-2 space-y-2 text-sm leading-6 text-[var(--tc-muted)]">
                  {section.paragraphKeys.map((key) => (
                    <p key={key}>{t(key)}</p>
                  ))}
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
