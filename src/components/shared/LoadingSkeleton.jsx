import React from 'react'

export function Skeleton({ width = '100%', height = '1rem', borderRadius = '4px', style = {} }) {
  return (
    <span
      className="skeleton"
      style={{ width, height, borderRadius, display: 'block', ...style }}
      aria-hidden="true"
    />
  )
}

export function CardSkeleton({ rows = 4 }) {
  return (
    <div className="skeleton-card" role="status" aria-label="Loading…">
      <Skeleton width="40%" height="0.75rem" style={{ marginBottom: '1.5rem' }} />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton
          key={i}
          width={`${70 + Math.sin(i) * 20}%`}
          height="0.875rem"
          style={{ marginBottom: '0.75rem' }}
        />
      ))}
    </div>
  )
}

export function ScoreSkeleton() {
  return (
    <div className="skeleton-score" role="status" aria-label="Loading compliance score…">
      <Skeleton width="140px" height="140px" borderRadius="50%" style={{ margin: '0 auto 1rem' }} />
      <Skeleton width="60%" height="1rem" style={{ margin: '0 auto 0.5rem' }} />
      <Skeleton width="40%" height="0.75rem" style={{ margin: '0 auto' }} />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="skeleton-table" role="status" aria-label="Loading findings…">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-row">
          <Skeleton width="60px" height="1.25rem" borderRadius="12px" />
          <Skeleton width="45%" height="0.875rem" />
          <Skeleton width="20%" height="0.875rem" />
          <Skeleton width="15%" height="1.1rem" borderRadius="12px" />
        </div>
      ))}
    </div>
  )
}
