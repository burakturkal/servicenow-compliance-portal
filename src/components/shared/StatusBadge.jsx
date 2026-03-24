import React from 'react'

const SEVERITY_LABELS = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  accepted: 'Accepted',
}

const PRIORITY_LABELS = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export function SeverityBadge({ severity }) {
  return (
    <span className={`badge badge--severity badge--${severity}`}>
      {SEVERITY_LABELS[severity] || severity}
    </span>
  )
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge--status badge--status-${status}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge--priority badge--priority-${priority}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  )
}
