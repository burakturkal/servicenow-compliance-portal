import React, { useState, useMemo } from 'react'
import { TableSkeleton } from './shared/LoadingSkeleton.jsx'
import { EmptyState } from './shared/EmptyState.jsx'
import { SectionError } from './shared/ErrorBanner.jsx'
import { SeverityBadge, StatusBadge } from './shared/StatusBadge.jsx'

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 }
const ALL_SEVERITIES = ['critical', 'high', 'medium', 'low']
const ALL_STATUSES = ['open', 'in_progress', 'resolved', 'accepted']

function formatAge(iso) {
  const diffMs = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diffMs / 864e5)
  if (days === 0) return 'Today'
  if (days === 1) return '1d ago'
  return `${days}d ago`
}

function FindingRow({ finding, expanded, onToggle }) {
  const { id, title, severity, category, status, discoveredAt, affectedResource, description } = finding
  return (
    <>
      <tr
        className={`finding-row finding-row--${severity} ${expanded ? 'finding-row--expanded' : ''}`}
        onClick={onToggle}
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onToggle()}
        aria-expanded={expanded}
      >
        <td className="finding-row__severity">
          <SeverityBadge severity={severity} />
        </td>
        <td className="finding-row__title">
          <span className="finding-row__title-text">{title}</span>
          <span className="finding-row__id">{id}</span>
        </td>
        <td className="finding-row__resource">{affectedResource}</td>
        <td className="finding-row__category">{category}</td>
        <td className="finding-row__age">{formatAge(discoveredAt)}</td>
        <td className="finding-row__status">
          <StatusBadge status={status} />
        </td>
        <td className="finding-row__chevron" aria-hidden="true">
          <svg viewBox="0 0 12 12" fill="none" width="10">
            <path
              d={expanded ? 'M2 8l4-4 4 4' : 'M2 4l4 4 4-4'}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </td>
      </tr>
      {expanded && (
        <tr className="finding-detail-row">
          <td colSpan={7}>
            <div className="finding-detail">
              <p className="finding-detail__desc">{description}</p>
              <div className="finding-detail__meta">
                <span>Discovered: {new Date(discoveredAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                <span>Resource: {affectedResource}</span>
                <span>Category: {category}</span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export function FindingsList({ data, loading, error, onRetry }) {
  const [severityFilter, setSeverityFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

  const filtered = useMemo(() => {
    if (!data) return []
    return data
      .filter(f => severityFilter === 'all' || f.severity === severityFilter)
      .filter(f => statusFilter === 'all' || f.status === statusFilter)
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
  }, [data, severityFilter, statusFilter])

  const counts = useMemo(() => {
    if (!data) return {}
    return data.reduce((acc, f) => {
      acc[f.severity] = (acc[f.severity] || 0) + 1
      return acc
    }, {})
  }, [data])

  if (loading) return (
    <div className="card card--findings">
      <div className="card__header"><span className="card__label">Recent Findings &amp; Drift</span></div>
      <TableSkeleton rows={5} />
    </div>
  )

  if (error) return (
    <div className="card card--findings">
      <div className="card__header"><span className="card__label">Recent Findings &amp; Drift</span></div>
      <SectionError error={error} onRetry={onRetry} />
    </div>
  )

  return (
    <div className="card card--findings">
      <div className="card__header">
        <span className="card__label">Recent Findings &amp; Drift</span>
        <span className="card__count">{data.length} total</span>
      </div>

      {/* Filters */}
      <div className="findings-filters">
        <div className="filter-group">
          <button
            className={`filter-chip ${severityFilter === 'all' ? 'filter-chip--active' : ''}`}
            onClick={() => setSeverityFilter('all')}
          >
            All
          </button>
          {ALL_SEVERITIES.map(s => (
            <button
              key={s}
              className={`filter-chip filter-chip--${s} ${severityFilter === s ? 'filter-chip--active' : ''}`}
              onClick={() => setSeverityFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
              {counts[s] ? <span className="filter-chip__count">{counts[s]}</span> : null}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            {ALL_STATUSES.map(s => (
              <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="findings"
          title="No findings match your filters"
          message="Try adjusting the severity or status filters above."
          action="Clear filters"
          onAction={() => { setSeverityFilter('all'); setStatusFilter('all') }}
        />
      ) : (
        <div className="findings-table-wrapper">
          <table className="findings-table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Finding</th>
                <th>Resource</th>
                <th>Category</th>
                <th>Age</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map(f => (
                <FindingRow
                  key={f.id}
                  finding={f}
                  expanded={expandedId === f.id}
                  onToggle={() => setExpandedId(prev => prev === f.id ? null : f.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
