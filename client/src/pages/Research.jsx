import { Link } from 'react-router-dom'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'
import { RESEARCH_DISCLAIMER_KEY, RESEARCH_SECTIONS } from '../researchContent'

function Research() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen bg-[#F4F8F4] px-5 py-8 text-[#18392B] sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#18392B]"
          >
            <Logo className="h-8 w-8" />
            <span>{t('app.name')}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Link
              to="/home"
              className="rounded-xl border border-[#CFE0D5] bg-white px-3.5 py-2 text-sm font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:bg-[#F1F8F3]"
            >
              {t('common.backToHome')}
            </Link>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-[#DCE9DF] bg-white p-6 text-[#18392B] shadow-[0_10px_30px_rgba(24,57,43,0.06)] sm:p-8">
          <p className="text-sm font-semibold text-[#2E7D5B]">{t('research.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#18392B] sm:text-4xl">
            {t('research.title')}
          </h1>
          <p className="mt-3 text-base leading-7 text-[#3C5A4B]">{t('research.subtitle')}</p>

          <p className="mt-6 rounded-xl border border-[#F4B23E] bg-[#FFF7E6] p-4 text-sm leading-6 text-[#18392B]">
            {t(RESEARCH_DISCLAIMER_KEY)}
          </p>

          <nav aria-label={t('research.sectionsLabel')} className="mt-5 flex flex-wrap gap-2">
            {RESEARCH_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-[#CFE0D5] bg-white px-3 py-1.5 text-sm font-medium text-[#18392B] transition hover:border-[#2E7D5B] hover:text-[#2E7D5B]"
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
                className="scroll-mt-6 rounded-xl border border-[#DCE9DF] bg-[#F8FBF8] p-5"
              >
                <h2 className="text-xl font-semibold text-[#18392B]">{t(section.titleKey)}</h2>
                <div className="mt-2 space-y-2 text-sm leading-6 text-[#3C5A4B]">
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
