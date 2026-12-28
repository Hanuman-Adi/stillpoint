import { Link } from 'react-router-dom'
import LanguageToggle from '../components/LanguageToggle'
import Logo from '../components/Logo'
import { useLanguage } from '../LanguageContext'
import { RESEARCH_DISCLAIMER_KEY, RESEARCH_SECTIONS } from '../researchContent'

function Research() {
  const { t } = useLanguage()

  return (
    <main className="min-h-screen bg-[#DCE3F0] px-5 py-8 text-[#2B2F45] sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <header className="np-header -mx-5 mb-6 flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold text-[#2B2F45]"
          >
            <Logo className="h-8 w-8" />
            <span>{t('app.name')}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Link
              to="/home"
              className="rounded-xl border border-[#B9C3D8] bg-[#DCE3F0] px-3.5 py-2 text-sm font-medium text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
            >
              {t('common.backToHome')}
            </Link>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-[#B9C3D8] bg-[#DCE3F0] p-6 text-[#2B2F45] shadow-[-8px_-8px_16px_#F4F7FD,8px_8px_16px_#B9C3D8] sm:p-8">
          <p className="text-sm font-semibold text-[#5B4BCF]">{t('research.eyebrow')}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#2B2F45] sm:text-4xl">
            {t('research.title')}
          </h1>
          <p className="mt-3 text-base leading-7 text-[#565C7E]">{t('research.subtitle')}</p>

          <p className="mt-6 rounded-xl border border-[#FFB84D] bg-[#F4F7FD] p-4 text-sm leading-6 text-[#2B2F45]">
            {t(RESEARCH_DISCLAIMER_KEY)}
          </p>

          <nav aria-label={t('research.sectionsLabel')} className="mt-5 flex flex-wrap gap-2">
            {RESEARCH_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border border-[#B9C3D8] bg-[#DCE3F0] px-3 py-1.5 text-sm font-medium text-[#2B2F45] transition hover:border-[#5B4BCF] hover:text-[#5B4BCF]"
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
                className="scroll-mt-6 rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-5"
              >
                <h2 className="text-xl font-semibold text-[#2B2F45]">{t(section.titleKey)}</h2>
                <div className="mt-2 space-y-2 text-sm leading-6 text-[#565C7E]">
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
