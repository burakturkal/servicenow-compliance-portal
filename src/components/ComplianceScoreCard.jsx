import React, { useEffect, useRef, useState } from 'react'
import { ScoreSkeleton } from './shared/LoadingSkeleton.jsx'
import { SectionError } from './shared/ErrorBanner.jsx'

const GRADE_COLOR = { A: '#22c55e', B: '#84cc16', C: '#f59e0b', D: '#f97316', F: '#ef4444' }

function ArcGauge({ score, grade }) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const frameRef = useRef(null)

  useEffect(() => {
    const duration = 1200
    const start = performance.now()
    const from = 0

    const tick = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedScore(Math.round(from + (score - from) * eased))
      if (progress < 1) frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [score])

  // SVG arc math
  const r = 58
  const cx = 72
  const cy = 72
  const circumference = 2 * Math.PI * r
  // Arc spans 240° (from 150° to 390°), leaving 120° gap at bottom
  const arcLength = (circumference * 240) / 360
  const fillLength = (arcLength * animatedScore) / 100
  const gapLength = circumference - arcLength
  const color = GRADE_COLOR[grade] || '#f59e0b'

  // dasharray: fill, then gap to close arc, then remaining
  const trackDash = `${arcLength} ${gapLength}`
  const fillDash = `${fillLength} ${circumference - fillLength}`

  // Rotate so gap is at bottom center
  const rotation = 150

  return (
    <div className="arc-gauge">
      <svg viewBox="0 0 144 144" className="arc-gauge__svg" aria-hidden="true">
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="var(--color-surface-3)"
          strokeWidth="10"
          strokeDasharray={trackDash}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${cx} ${cy})`}
        />
        {/* Fill */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={fillDash}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${cx} ${cy})`}
          style={{ transition: 'none', filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
        {/* Score number */}
        <text
          x={cx} y={cy - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          className="arc-gauge__score-text"
          fill="var(--color-text-primary)"
        >
          {animatedScore}
        </text>
        {/* Grade */}
        <text
          x={cx} y={cy + 22}
          textAnchor="middle"
          dominantBaseline="middle"
          className="arc-gauge__grade-text"
          fill={color}
        >
          {grade}
        </text>
      </svg>
    </div>
  )
}

function TrendIndicator({ trend, delta }) {
  const map = {
    up: { symbol: '↑', label: 'Improving', cls: 'trend--up' },
    down: { symbol: '↓', label: 'Declining', cls: 'trend--down' },
    stable: { symbol: '→', label: 'Stable', cls: 'trend--stable' },
  }
  const { symbol, label, cls } = map[trend] || map.stable
  return (
    <span className={`trend-indicator ${cls}`}>
      <span className="trend-indicator__symbol">{symbol}</span>
      <span className="trend-indicator__label">
        {label} {delta > 0 ? `+${delta}` : delta} pts
      </span>
    </span>
  )
}

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function ComplianceScoreCard({ data, loading, error, onRetry }) {
  if (loading) return (
    <div className="card card--score">
      <div className="card__header"><span className="card__label">Compliance Score</span></div>
      <ScoreSkeleton />
    </div>
  )

  if (error) return (
    <div className="card card--score">
      <div className="card__header"><span className="card__label">Compliance Score</span></div>
      <SectionError error={error} onRetry={onRetry} />
    </div>
  )

  const { score, grade, trend, trendDelta, lastUpdated, framework } = data

  return (
    <div className="card card--score">
      <div className="card__header">
        <span className="card__label">Compliance Score</span>
        <span className="card__framework">{framework}</span>
      </div>

      <ArcGauge score={score} grade={grade} />

      <div className="score-meta">
        <TrendIndicator trend={trend} delta={trendDelta} />
        <span className="score-meta__updated">
          Updated {formatTimestamp(lastUpdated)}
        </span>
      </div>

      <div className="score-legend">
        {[['A', '90–100'], ['B', '80–89'], ['C', '70–79'], ['D', '60–69'], ['F', '<60']].map(([g, range]) => (
          <div key={g} className={`score-legend__item ${grade === g ? 'score-legend__item--active' : ''}`}>
            <span className="score-legend__grade" style={{ color: GRADE_COLOR[g] }}>{g}</span>
            <span className="score-legend__range">{range}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
