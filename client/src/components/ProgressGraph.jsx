import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { fetchGameSessions } from '../gameSessions'
import { useLanguage } from '../LanguageContext'

function clamp(value) {
  return Math.max(0, Math.min(100, Number(value) || 0))
}

export function ProgressGraph({
  gameId,
  sessions: providedSessions,
  refreshKey = null,
  variant = 'default',
}) {
  const { t } = useLanguage()
  const isResult = variant === 'result'
  const [loadedSessions, setLoadedSessions] = useState(null)
  const [graphWidth, setGraphWidth] = useState(600)
  const graphRef = useRef(null)

  useEffect(() => {
    if (providedSessions) return
    let cancelled = false
    fetchGameSessions(gameId)
      .then((data) => {
        if (!cancelled) setLoadedSessions(Array.isArray(data.sessions) ? data.sessions : [])
      })
      .catch(() => {
        if (!cancelled) setLoadedSessions([])
      })
    return () => {
      cancelled = true
    }
  }, [gameId, providedSessions, refreshKey])

  const sessions = providedSessions ?? loadedSessions
  const points = useMemo(() => {
    if (!Array.isArray(sessions)) return []
    return [...sessions]
      .filter((session) => session.game === gameId)
      .sort((a, b) => Number(a.id) - Number(b.id))
      .slice(-7)
  }, [sessions, gameId])

  useLayoutEffect(() => {
    if (!isResult || points.length < 2) return undefined
    const node = graphRef.current
    if (!node) return undefined

    const measure = () => {
      const width = node.getBoundingClientRect().width || node.clientWidth
      if (!width) return
      setGraphWidth((current) => (Math.abs(current - width) < 0.5 ? current : width))
    }

    measure()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(node)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [isResult, points.length])

  if (!Array.isArray(sessions)) {
    return <p className="mt-3 text-sm text-[var(--tc-muted)]">{t('progress.loading')}</p>
  }
  if (points.length === 0) {
    return (
      <div className="progress-empty mt-4">
        <p>{t('progress.empty')}</p>
      </div>
    )
  }
  if (isResult && points.length === 1) {
    return (
      <div className="progress-start-badge-wrap">
        <p className="progress-start-badge">
          {t('progress.startingPointBadge', {
            score: Math.round(clamp(points[0].accuracy)),
          })}
        </p>
      </div>
    )
  }

  const width = isResult ? graphWidth : 320
  const height = isResult ? 130 : 170
  const left = isResult ? 34 : 42
  const right = isResult ? 20 : 12
  const top = isResult ? (gameId === 'tower-streams' ? 40 : 18) : 16
  const bottom = isResult ? 24 : 40
  const chartWidth = width - left - right
  const chartHeight = height - top - bottom
  const isTower = gameId === 'tower-streams'
  const gridValues = isResult ? [0, 50, 100] : [0, 25, 50, 75, 100]
  const yFor = (value) => top + chartHeight - (clamp(value) / 100) * chartHeight
  const xFor = (index) =>
    points.length === 1 ? left + chartWidth / 2 : left + (index / (points.length - 1)) * chartWidth

  const coordinates = points.map((session, index) => ({
    x: xFor(index),
    y: yFor(isTower ? (session.accuracy === 100 ? 100 : 0) : session.accuracy),
    value: clamp(session.accuracy),
  }))
  const path = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const latest = points[points.length - 1]
  const latestText =
    points.length === 1
      ? t('progress.startingPoint')
      : isTower
        ? latest.accuracy === 100
          ? t('progress.win')
          : t('progress.loss')
        : `${Math.round(clamp(latest.accuracy))}%`

  const summary = isTower
    ? `${points.map((session) => (session.accuracy === 100 ? t('progress.win') : t('progress.loss'))).join(', ')}`
    : `${t('progress.screenReader')}: ${points.map((session, index) => `${t('progress.attempt')} ${index + 1}: ${Math.round(clamp(session.accuracy))}%`).join(', ')}`

  return (
    <div
      ref={isResult ? graphRef : undefined}
      className={`progress-graph tc-bg-${gameId}${isResult ? ' progress-graph-result' : ''}`}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary}
        preserveAspectRatio="xMidYMid meet"
      >
        {gridValues.map((value) => {
          const y = yFor(value)
          return (
            <g key={value}>
              <line x1={left} x2={width - right} y1={y} y2={y} className="progress-grid" />
              <text x={left - 6} y={y + (isResult ? 4 : 3)} textAnchor="end" className="progress-axis-label">
                {isResult ? `${value}` : isTower ? '' : `${value}`}
              </text>
            </g>
          )
        })}

        {points.map((_, index) => {
          const x = xFor(index)
          return (
            <text
              key={index}
              x={x}
              y={isResult ? height - 6 : height - 23}
              textAnchor="middle"
              className="progress-axis-label"
            >
              {index + 1}
            </text>
          )
        })}

        {!isTower && (
          <path d={path} fill="none" className="progress-line progress-line-enter" />
        )}

        {coordinates.map((point, index) => {
          const isLatest = index === coordinates.length - 1
          return (
            <g key={index} className="progress-dot-group">
              {isLatest && <circle cx={point.x} cy={point.y} r="8" className="progress-glow" />}
              {isTower ? (
                <rect
                  x={point.x - 7}
                  y={point.y - 7}
                  width="14"
                  height="14"
                  rx="4"
                  className={points[index].accuracy === 100 ? 'progress-win' : 'progress-loss'}
                />
              ) : (
                <circle cx={point.x} cy={point.y} r={isLatest ? 5 : 4} className="progress-dot" />
              )}
              <text
                x={point.x}
                y={isResult ? Math.max(12, point.y - 9) : Math.max(10, point.y - 12)}
                textAnchor="middle"
                className="progress-value"
              >
                {isTower ? (points[index].accuracy === 100 ? t('progress.w') : t('progress.l')) : `${Math.round(point.value)}%`}
              </text>
            </g>
          )
        })}

      </svg>
      {!isResult && points.length === 1 && (
        <p className="progress-start-label">{latestText}</p>
      )}
      {isTower && points.length > 1 && (
        <div className="progress-tower-legend" aria-label={t('progress.towerLegend')}>
          <span><i className="progress-win" /> {t('progress.win')}</span>
          <span><i className="progress-loss" /> {t('progress.loss')}</span>
        </div>
      )}
    </div>
  )
}

export default ProgressGraph
