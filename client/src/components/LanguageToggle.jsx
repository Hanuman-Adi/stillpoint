import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'rounded-full px-2.5 py-1 text-sm font-semibold leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E7D5B]'
  const active = 'bg-[#2E7D5B] text-white'
  const idle = 'text-[#18392B] hover:bg-[#EAF3ED]'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#CFE0D5] bg-white p-1 shadow-sm"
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
      <span aria-hidden="true" className="px-0.5 text-xs font-medium text-[#8AA096]">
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
