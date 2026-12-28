import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'rounded-full px-2.5 py-1 text-sm font-semibold leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B4BCF]'
  const active = 'bg-[#5B4BCF] text-white'
  const idle = 'text-[#2B2F45] hover:bg-[#F4F7FD]'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#B9C3D8] bg-[#DCE3F0] p-1 shadow-sm"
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
      <span aria-hidden="true" className="px-0.5 text-xs font-medium text-[#8A90AC]">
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
