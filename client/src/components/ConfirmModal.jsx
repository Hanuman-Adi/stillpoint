// Reusable glass-dish confirmation dialog (replaces browser alert/confirm).

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tc-confirm-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2F3033]/40 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
    >
      <div
        className="np-card tc-page-enter w-full max-w-sm bg-white/95 p-5 text-left sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="tc-confirm-title" className="text-xl font-bold text-[#2F3033]">
          {title}
        </h2>
        {message && (
          <p className="mt-2 text-sm leading-6 text-[#56585D]">{message}</p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="np-btn px-4 py-2 text-sm"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`np-btn px-4 py-2 text-sm font-semibold text-white ${
              danger
                ? '!border-[#B54B4B] !bg-[#B54B4B] hover:!bg-[#993D3D]'
                : 'np-btn-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
