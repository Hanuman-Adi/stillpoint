import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'min-h-[32px] min-w-[32px] rounded-lg px-2 py-1 text-xs font-bold leading-none transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B32C9]'
  const active = 'bg-[var(--tc-screen-accent,#5B32C9)] text-white shadow-sm'
  const idle = 'text-[#3A2382] hover:bg-[#F0EAFE]'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-[#E4D9FC] bg-[#FFFDF9] p-1"
    >
      <button
        type="button"
        lang="mr"
        aria-pressed={lang === 'mr'}
        onClick={() => setLanguage('mr')}
        className={`${buttonBase} ${lang === 'mr' ? active : idle}`}
      >
        म
      </button>
      <span aria-hidden="true" className="px-0.5 text-xs font-semibold text-[#A39AAE]">
        /
      </span>
      <button
        type="button"
        lang="en"
        aria-pressed={lang === 'en'}
        onClick={() => setLanguage('en')}
        className={`${buttonBase} ${lang === 'en' ? active : idle}`}
      >
        EN
      </button>
    </div>
  )
}

export default LanguageToggle
