import React, { useState } from 'react'
import { useDashboardData } from './hooks/useDashboardData.js'
import { ComplianceScoreCard } from './components/ComplianceScoreCard.jsx'
import { SecuritySummaryPanel } from './components/SecuritySummaryPanel.jsx'
import { FindingsList } from './components/FindingsList.jsx'
import { RecommendedActions } from './components/RecommendedActions.jsx'
import { ErrorBanner } from './components/shared/ErrorBanner.jsx'

function RefreshIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
      <path
        d="M13.5 8A5.5 5.5 0 1 1 8 2.5c1.8 0 3.4.87 4.4 2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M12.5 2v3h-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function App() {
  const [simulateError, setSimulateError] = useState(false)
  const { data, loading, error, refresh } = useDashboardData({ simulateError })

  const handleRefresh = () => {
    refresh()
  }

  return (
    <div className="portal">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__logo">⬡</span>
          <span className="sidebar__name">SecureOps</span>
        </div>
        <nav className="sidebar__nav">
          <a href="#" className="sidebar__nav-item sidebar__nav-item--active">
            <svg viewBox="0 0 16 16" fill="none" width="16">
              <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            Dashboard
          </a>
          <a href="#" className="sidebar__nav-item">
            <svg viewBox="0 0 16 16" fill="none" width="16">
              <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 5v3.5l2 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Audit Log
          </a>
          <a href="#" className="sidebar__nav-item">
            <svg viewBox="0 0 16 16" fill="none" width="16">
              <path d="M8 2L3 5v4c0 2.5 2.2 4.3 5 5 2.8-.7 5-2.5 5-5V5L8 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            Policies
          </a>
          <a href="#" className="sidebar__nav-item">
            <svg viewBox="0 0 16 16" fill="none" width="16">
              <circle cx="8" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M2.5 14c0-2.5 2.5-4.5 5.5-4.5s5.5 2 5.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Users
          </a>
          <a href="#" className="sidebar__nav-item">
            <svg viewBox="0 0 16 16" fill="none" width="16">
              <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14M3.5 3.5l1 1M11.5 11.5l1 1M3.5 12.5l1-1M11.5 4.5l1-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Settings
          </a>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__org">
            <span className="sidebar__org-dot" />
            <div>
              <p className="sidebar__org-name">{data?.organization?.name || '—'}</p>
              <p className="sidebar__org-id">{data?.organization?.id || 'Loading…'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main">
        <header className="topbar">
          <div className="topbar__left">
            <h1 className="topbar__title">Compliance Overview</h1>
            <span className="topbar__subtitle">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
          <div className="topbar__right">
            {/* Dev toggle: simulate error */}
            <label className="toggle-label" title="Toggle error state (dev only)">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={e => setSimulateError(e.target.checked)}
              />
              <span>Simulate error</span>
            </label>
            <button
              className="btn btn--ghost btn--icon"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Refresh dashboard"
            >
              <RefreshIcon />
              Refresh
            </button>
          </div>
        </header>

        {error && !loading && (
          <ErrorBanner
            error={error}
            onRetry={handleRefresh}
          />
        )}

        <div className="dashboard-grid">
          {/* Top row: Score + Security Summary */}
          <div className="grid-col grid-col--sidebar">
            <ComplianceScoreCard
              data={data?.complianceScore}
              loading={loading}
              error={error}
              onRetry={handleRefresh}
            />
            <SecuritySummaryPanel
              data={data?.securitySummary}
              loading={loading}
              error={error}
              onRetry={handleRefresh}
            />
          </div>

          {/* Right col: Actions */}
          <div className="grid-col grid-col--actions">
            <RecommendedActions
              data={data?.recommendedActions || []}
              loading={loading}
              error={error}
              onRetry={handleRefresh}
            />
          </div>

          {/* Full-width: Findings */}
          <div className="grid-col grid-col--full">
            <FindingsList
              data={data?.findings || []}
              loading={loading}
              error={error}
              onRetry={handleRefresh}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
