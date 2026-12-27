import { useEffect, useRef, useState } from 'react'
import { RESEARCH_DISCLAIMER, researchSection } from '../researchContent'

function ResearchInfoButton({ sectionId, onOpenChange }) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef(null)
  const section = researchSection(sectionId)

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
        aria-label={`Research note for ${section.title}`}
        title={`Research note: ${section.title}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 text-base font-semibold text-slate-200 transition hover:border-teal-400 hover:bg-slate-900 hover:text-teal-200"
      >
        i
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-5"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeInfo()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`research-${section.id}-title`}
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-left shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-teal-400">
                  Research note
                </p>
                <h2
                  id={`research-${section.id}-title`}
                  className="mt-1 text-2xl font-semibold tracking-tight text-slate-100"
                >
                  {section.title}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeInfo}
                aria-label="Close research note"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-700 text-xl leading-none text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <p className="mt-5 rounded-xl border border-slate-700 bg-slate-950/60 p-4 text-sm leading-6 text-slate-300">
              {RESEARCH_DISCLAIMER}
            </p>

            <p className="mt-4 text-xs text-slate-500">
              Close this note to return to where you were.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default ResearchInfoButton
