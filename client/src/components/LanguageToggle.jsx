import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'min-h-[36px] min-w-[34px] rounded-full px-2.5 py-1 text-sm font-semibold leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6F5B7E]'
  const active = 'bg-[#6F5B7E] text-white'
  const idle = 'bg-white text-[#2F3033] hover:bg-[#EEE8F2]'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#D9D4C8] bg-[#FFFFFF] p-1"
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
