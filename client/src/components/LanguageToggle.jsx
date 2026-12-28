import { useLanguage } from '../LanguageContext'

function LanguageToggle() {
  const { lang, setLanguage, t } = useLanguage()
  const buttonBase =
    'min-h-[36px] min-w-[34px] rounded-lg px-2.5 py-1 text-sm font-semibold leading-none transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
  const active = 'bg-[#F2D8C9] text-[#2F3033]'
  const idle = 'text-white hover:bg-white/15'

  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-white/25 bg-white/10 p-1"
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
      <span aria-hidden="true" className="px-0.5 text-xs font-semibold text-white/60">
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
