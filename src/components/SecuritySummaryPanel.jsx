import React from 'react'
import { CardSkeleton } from './shared/LoadingSkeleton.jsx'
import { SectionError } from './shared/ErrorBanner.jsx'

const SEVERITY_CONFIG = [
  { key: 'critical', label: 'Critical', color: 'var(--color-critical)' },
  { key: 'high',     label: 'High',     color: 'var(--color-high)' },
  { key: 'medium',   label: 'Medium',   color: 'var(--color-medium)' },
  { key: 'low',      label: 'Low',      color: 'var(--color-low)' },
]

function VulnBar({ counts }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0) return <div className="vuln-bar vuln-bar--empty" />

  return (
    <div className="vuln-bar" title={`${total} total open vulnerabilities`}>
      {SEVERITY_CONFIG.map(({ key, color }) =>
        counts[key] > 0 ? (
          <div
            key={key}
            className="vuln-bar__segment"
            style={{
              width: `${(counts[key] / total) * 100}%`,
              background: color,
            }}
            title={`${key}: ${counts[key]}`}
          />
        ) : null
      )}
    </div>
  )
}

function PatchBar({ value }) {
  const color = value >= 90 ? 'var(--color-low)' : value >= 75 ? 'var(--color-medium)' : 'var(--color-critical)'
  return (
    <div className="patch-bar">
      <div className="patch-bar__track">
        <div
          className="patch-bar__fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className="patch-bar__pct" style={{ color }}>{value}%</span>
    </div>
  )
}

function formatScanTime(iso) {
  const now = new Date()
  const scanned = new Date(iso)
  const diffHrs = Math.round((now - scanned) / 36e5)
  if (diffHrs < 1) return 'Just now'
  if (diffHrs < 24) return `${diffHrs}h ago`
  return scanned.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function SecuritySummaryPanel({ data, loading, error, onRetry }) {
  if (loading) return (
    <div className="card card--security">
      <div className="card__header"><span className="card__label">Security Summary</span></div>
      <CardSkeleton rows={5} />
    </div>
  )

  if (error) return (
    <div className="card card--security">
      <div className="card__header"><span className="card__label">Security Summary</span></div>
      <SectionError error={error} onRetry={onRetry} />
    </div>
  )

  const { openVulnerabilities, patchCompliance, lastScanAt, threatIndicators, assetsMonitored } = data
  const total = Object.values(openVulnerabilities).reduce((a, b) => a + b, 0)

  return (
    <div className="card card--security">
      <div className="card__header">
        <span className="card__label">Security Summary</span>
        <span className="card__meta">
          Last scan: {formatScanTime(lastScanAt)}
        </span>
      </div>

      {/* Vuln counts */}
      <div className="vuln-counts">
        {SEVERITY_CONFIG.map(({ key, label, color }) => (
          <div key={key} className="vuln-count-item">
            <span className="vuln-count-item__num" style={{ color }}>
              {openVulnerabilities[key]}
            </span>
            <span className="vuln-count-item__label">{label}</span>
          </div>
        ))}
      </div>

      <VulnBar counts={openVulnerabilities} />

      <div className="security-meta">
        <p className="security-meta__total">
          <strong>{total}</strong> open vulnerabilities across{' '}
          <strong>{assetsMonitored}</strong> monitored assets
        </p>
      </div>

      {/* Patch compliance */}
      <div className="patch-section">
        <div className="patch-section__header">
          <span className="patch-section__label">Patch Compliance</span>
        </div>
        <PatchBar value={patchCompliance} />
      </div>

      {/* Threat indicators */}
      {threatIndicators > 0 && (
        <div className="threat-indicator-row">
          <span className="threat-dot" />
          <span className="threat-text">
            <strong>{threatIndicators}</strong> active threat indicator{threatIndicators !== 1 ? 's' : ''} under investigation
          </span>
        </div>
      )}
    </div>
  )
}
