import { useLanguage } from '../LanguageContext'

const RATING_KEYS = [
  ['focus', 'assessment.focus.label'],
  ['calmness', 'assessment.calmness.label'],
  ['patience', 'assessment.patience.label'],
  ['emotionalAwareness', 'assessment.emotionalAwareness.label'],
  ['confidence', 'assessment.confidence.label'],
]

export default function BeforeAfterBars({ before, after }) {
  const { t } = useLanguage()
  const hasAfter = Boolean(after?.answers)
  const rows = RATING_KEYS.filter(([key]) =>
    typeof before?.answers?.[key] === 'number' ||
    (hasAfter && typeof after?.answers?.[key] === 'number'),
  )

  if (rows.length === 0) {
    return null
  }

  const width = 430
  const rowHeight = 38
  const height = 28 + rows.length * rowHeight
  const labelWidth = 112
  const barWidth = 118
  const beforeX = labelWidth
  const afterX = labelWidth + barWidth + 28

  return (
    <svg
      className="before-after-bars"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${t('progress.beforeAfterSummary')}: ${rows.map(([key, labelKey]) => {
        const beforeValue = before?.answers?.[key]
        const afterValue = after?.answers?.[key]
        return `${t(labelKey)} ${t('progress.before')} ${beforeValue ?? t('progress.notAvailable')}${hasAfter ? `, ${t('progress.after')} ${afterValue ?? t('progress.notAvailable')}` : ''}`
      }).join('; ')}`}
    >
      {rows.map(([key, labelKey], index) => {
        const y = 24 + index * rowHeight
        const beforeValue = before?.answers?.[key]
        const afterValue = after?.answers?.[key]
        const beforeWidth = typeof beforeValue === 'number' ? (beforeValue / 5) * barWidth : 0
        const afterWidth = typeof afterValue === 'number' ? (afterValue / 5) * barWidth : 0
        const delta =
          typeof beforeValue === 'number' && typeof afterValue === 'number'
            ? afterValue - beforeValue
            : null

        return (
          <g key={key} className="before-after-row">
            <text x="0" y={y + 2} className="before-after-label">{t(labelKey)}</text>
            {typeof beforeValue === 'number' && (
              <>
                <rect x={beforeX} y={y - 12} width={beforeWidth} height="10" rx="5" className="before-bar" />
                <text x={beforeX + beforeWidth + 5} y={y - 4} className="before-after-value">{beforeValue}</text>
              </>
            )}
            {hasAfter && typeof afterValue === 'number' && (
              <>
                <rect x={afterX} y={y - 12} width={afterWidth} height="10" rx="5" className="after-bar" />
                <text x={afterX + afterWidth + 5} y={y - 4} className="before-after-value">{afterValue}</text>
              </>
            )}
            {delta !== null && delta !== 0 && (
              <text x={width - 2} y={y - 4} textAnchor="end" className="before-after-delta">
                {delta > 0 ? `+${delta}` : delta}
              </text>
            )}
            {delta === 0 && (
              <text x={width - 2} y={y - 4} textAnchor="end" className="before-after-delta">0</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
