import React from 'react'

const ICONS = {
  findings: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M24 16v8M24 30v2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  actions: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="12" width="32" height="28" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M16 22h16M16 29h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  default: (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="2" />
      <path d="M24 16v8M24 30v2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
}

export function EmptyState({ icon = 'default', title, message, action, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{ICONS[icon] || ICONS.default}</div>
      <p className="empty-state__title">{title}</p>
      {message && <p className="empty-state__message">{message}</p>}
      {action && onAction && (
        <button className="btn btn--ghost" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  )
}
