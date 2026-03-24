import React, { useState } from 'react'
import { CardSkeleton } from './shared/LoadingSkeleton.jsx'
import { EmptyState } from './shared/EmptyState.jsx'
import { SectionError } from './shared/ErrorBanner.jsx'
import { PriorityBadge } from './shared/StatusBadge.jsx'

const EFFORT_LABELS = { low: 'Low effort', medium: 'Med effort', high: 'High effort' }
const EFFORT_DOTS = { low: 1, medium: 2, high: 3 }

function EffortIndicator({ effort }) {
  const dots = EFFORT_DOTS[effort] || 1
  return (
    <span className="effort-indicator" title={EFFORT_LABELS[effort]}>
      {[1, 2, 3].map(i => (
        <span key={i} className={`effort-dot ${i <= dots ? 'effort-dot--filled' : ''}`} />
      ))}
      <span className="effort-indicator__label">{EFFORT_LABELS[effort]}</span>
    </span>
  )
}

function formatDueDate(iso) {
  if (!iso) return null
  const date = new Date(iso)
  const now = new Date()
  const diffDays = Math.ceil((date - now) / 864e5)
  const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (diffDays < 0) return { label: `Overdue (${label})`, overdue: true }
  if (diffDays === 0) return { label: 'Due today', overdue: false }
  if (diffDays <= 3) return { label: `Due ${label}`, urgent: true }
  return { label: `Due ${label}`, overdue: false }
}

function ActionItem({ action, dismissed, onDismiss, onAcknowledge }) {
  const { id, title, priority, impact, effort, category, dueDate, overdue } = action
  const due = dueDate ? formatDueDate(dueDate) : null

  if (dismissed) return null

  return (
    <div className={`action-item action-item--${priority} ${overdue ? 'action-item--overdue' : ''}`}>
      <div className="action-item__header">
        <PriorityBadge priority={priority} />
        <span className="action-item__category">{category}</span>
        {due && (
          <span className={`action-item__due ${due.overdue ? 'action-item__due--overdue' : due.urgent ? 'action-item__due--urgent' : ''}`}>
            {due.label}
          </span>
        )}
      </div>

      <p className="action-item__title">{title}</p>
      <p className="action-item__impact">{impact}</p>

      <div className="action-item__footer">
        <EffortIndicator effort={effort} />
        <div className="action-item__actions">
          <button className="btn btn--ghost btn--sm" onClick={() => onDismiss(id)}>
            Dismiss
          </button>
          <button className="btn btn--primary btn--sm" onClick={() => onAcknowledge(id)}>
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  )
}

export function RecommendedActions({ data, loading, error, onRetry }) {
  const [dismissed, setDismissed] = useState(new Set())
  const [acknowledged, setAcknowledged] = useState(new Set())

  const handleDismiss = (id) => setDismissed(prev => new Set([...prev, id]))
  const handleAcknowledge = (id) => setAcknowledged(prev => new Set([...prev, id]))

  if (loading) return (
    <div className="card card--actions">
      <div className="card__header"><span className="card__label">Recommended Actions</span></div>
      <CardSkeleton rows={4} />
    </div>
  )

  if (error) return (
    <div className="card card--actions">
      <div className="card__header"><span className="card__label">Recommended Actions</span></div>
      <SectionError error={error} onRetry={onRetry} />
    </div>
  )

  const visible = data.filter(a => !dismissed.has(a.id) && !acknowledged.has(a.id))

  return (
    <div className="card card--actions">
      <div className="card__header">
        <span className="card__label">Recommended Actions</span>
        <span className="card__count">{visible.length} pending</span>
      </div>

      {acknowledged.size > 0 && (
        <div className="ack-banner">
          <svg viewBox="0 0 14 14" fill="none" width="13">
            <path d="M2.5 7l3 3 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {acknowledged.size} action{acknowledged.size !== 1 ? 's' : ''} acknowledged
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon="actions"
          title="No pending actions"
          message={
            dismissed.size > 0 || acknowledged.size > 0
              ? "All actions have been addressed."
              : "No recommended actions at this time."
          }
        />
      ) : (
        <div className="actions-list">
          {visible.map(action => (
            <ActionItem
              key={action.id}
              action={action}
              dismissed={dismissed.has(action.id)}
              onDismiss={handleDismiss}
              onAcknowledge={handleAcknowledge}
            />
          ))}
        </div>
      )}
    </div>
  )
}
