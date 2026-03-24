import React from 'react'

/**
 * @param {{ error: import('../../hooks/useDashboardData').ErrorShape|string|null, onRetry: Function }} props
 */
export function ErrorBanner({ error, onRetry }) {
  if (!error) return null
  // Accept both structured { code, message, retryable } and plain strings for flexibility
  const message = typeof error === 'string' ? error : error.message
  const retryable = typeof error === 'string' ? true : error.retryable

  return (
    <div className="error-banner" role="alert">
      <svg className="error-banner__icon" viewBox="0 0 20 20" fill="none">
        <path
          d="M9 3.5L1.5 16.5h15L9 3.5z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M9 9v3M9 13.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="error-banner__message">{message}</span>
      {retryable && onRetry && (
        <button className="error-banner__retry" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export function SectionError({ error, onRetry }) {
  const message = !error ? 'Failed to load this section.' :
    typeof error === 'string' ? error : error.message
  const retryable = !error || typeof error === 'string' ? true : error.retryable

  return (
    <div className="section-error">
      <p className="section-error__msg">
        <svg viewBox="0 0 16 16" fill="none" width="14" height="14" style={{ marginRight: '6px', verticalAlign: 'middle' }}>
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 5v3.5M8 10v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        {message}
      </p>
      {retryable && onRetry && (
        <button className="btn btn--ghost btn--sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
