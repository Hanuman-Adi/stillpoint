import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'min-h-[36px] min-w-[34px] rounded-full px-2.5 py-1 text-sm font-bold leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A9D8F]'
  const active = 'bg-[#F6A623] text-[#3A2E2A]'
  const idle = 'bg-[#FFFBF2] text-[#3A2E2A] hover:bg-[#FBDAC2]'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border-2 border-[#7A5C48] bg-[#FFFBF2] p-1"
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
      <span aria-hidden="true" className="px-0.5 text-xs font-semibold text-[#2F3033]">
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
