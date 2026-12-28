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
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B9C3D8] bg-[#DCE3F0] text-base font-semibold text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
      >
        i
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2F45]/35 p-5"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeInfo()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`research-${section.id}-title`}
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#B9C3D8] bg-[#DCE3F0] p-6 text-left text-[#2B2F45] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#5B4BCF]">{t('info.eyebrow')}</p>
                <h2
                  id={`research-${section.id}-title`}
                  className="mt-1 text-2xl font-semibold text-[#2B2F45]"
                >
                  {title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeInfo}
                aria-label={t('info.close')}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B9C3D8] text-xl leading-none text-[#2B2F45] transition hover:border-[#5B4BCF] hover:bg-[#F4F7FD]"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-6 text-[#565C7E]">
              {section.paragraphKeys.map((key) => (
                <p key={key}>{t(key)}</p>
              ))}
            </div>

            <p className="mt-5 rounded-xl border border-[#B9C3D8] bg-[#F4F7FD] p-4 text-sm leading-6 text-[#565C7E]">
              {t(RESEARCH_DISCLAIMER_KEY)}
            </p>

            <p className="mt-4 text-xs text-[#8A90AC]">{t('info.closeHint')}</p>
          </div>
        </div>
      )}
    </>
  )
}

export default ResearchInfoButton
