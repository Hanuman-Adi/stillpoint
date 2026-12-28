import { MOOD_OPTIONS } from '../moods'
import { useLanguage } from '../LanguageContext'

const MOOD_STYLES = {
  calm: {
    idle: 'border-[#B8D8C2] bg-[#E6F4EA] text-[#1E5631] hover:bg-[#D2EBD9]',
    active: 'border-[#2E7D4F] bg-[#D2EBD9] text-[#164225] ring-2 ring-[#2E7D4F]/35 shadow-sm',
    label: 'text-[#1E5631]',
  },
  okay: {
    idle: 'border-[#B9D5EE] bg-[#E8F2FC] text-[#1E4B78] hover:bg-[#D4E7FA]',
    active: 'border-[#2B6CB0] bg-[#D4E7FA] text-[#163A5F] ring-2 ring-[#2B6CB0]/35 shadow-sm',
    label: 'text-[#1E4B78]',
  },
  frustrated: {
    idle: 'border-[#F2C1B8] bg-[#FCEAE6] text-[#8A3122] hover:bg-[#F9D6CE]',
    active: 'border-[#D45D49] bg-[#F9D6CE] text-[#6B2216] ring-2 ring-[#D45D49]/35 shadow-sm',
    label: 'text-[#8A3122]',
  },
}

function MoodDisplay({ variant = 'label', mood, value, onSelect, disabled = false, className = '' }) {
  const { t } = useLanguage()

  if (variant === 'label') {
    const option = MOOD_OPTIONS.find(({ value: moodValue }) => moodValue === mood)
    if (!option) return null
    const style = MOOD_STYLES[option.tone]

    return (
      <span className={`inline-flex min-w-0 items-center gap-1 whitespace-nowrap font-semibold ${style.label} ${className}`}>
        <span aria-hidden="true">{option.emoji}</span>
        <span>{t(`mood.${option.value}`)}</span>
      </span>
    )
  }

  return (
    <div className={`grid grid-cols-1 gap-2 sm:grid-cols-3 ${className}`}>
      {MOOD_OPTIONS.map((option) => {
        const active = value === option.value
        const style = MOOD_STYLES[option.tone]

        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onSelect?.(option.value)}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              active ? style.active : style.idle
            }`}
          >
            <span aria-hidden="true">{option.emoji}</span>
            <span>{t(`mood.${option.value}`)}</span>
            {active && <span aria-hidden="true" className="ml-0.5 font-black">✓</span>}
          </button>
        )
      })}
    </div>
  )
}

export default MoodDisplay
