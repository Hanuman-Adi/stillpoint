import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../LanguageContext'
import { RESEARCH_DISCLAIMER_KEY, researchSection } from '../researchContent'

function ResearchInfoButton({ sectionId, onOpenChange }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const section = researchSection(sectionId)
  const title = section ? t(section.titleKey) : ''

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        onOpenChange?.(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    closeRef.current?.focus()
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  function openInfo() {
    if (!section) return
    setOpen(true)
    onOpenChange?.(true)
  }

  function closeInfo() {
    setOpen(false)
    onOpenChange?.(false)
  }

  if (!section) return null

  return (
    <>
      <button
        type="button"
        onClick={openInfo}
        aria-label={t('info.ariaOpen', { title })}
        title={t('info.title', { title })}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9D4C8] bg-[#FFFFFF] text-base font-bold text-[#2F3033] transition hover:bg-[#EEE8F2]"
      >
        i
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2F3033]/50 p-4"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeInfo()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`research-${section.id}-title`}
            className="np-card max-h-[85vh] w-full max-w-[calc(100vw-2rem)] overflow-y-auto p-5 text-left sm:max-w-md sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#6F5B7E]">{t('info.eyebrow')}</p>
                <h2
                  id={`research-${section.id}-title`}
                  className="mt-1 text-2xl font-bold text-[#2F3033]"
                >
                  {title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeInfo}
                aria-label={t('info.close')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9D4C8] bg-[#F7F5EF] text-xl leading-none text-[#2F3033] transition hover:bg-[#EEE8F2]"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-3 text-base leading-7 text-[#2F3033]">
              {section.paragraphKeys.map((key) => (
                <p key={key}>{t(key)}</p>
              ))}
            </div>

            <p className="mt-5 rounded-xl border border-[#D9D4C8] bg-[#E6EEE7] p-4 text-sm leading-6 text-[#2F3033]">
              {t(RESEARCH_DISCLAIMER_KEY)}
            </p>

            <button
              type="button"
              onClick={closeInfo}
              className="np-btn np-btn-primary mt-5 w-full px-4 py-3 text-sm"
            >
              {t('info.close')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default ResearchInfoButton
