# Compliance Portal Prototype

A client-facing compliance and security operations dashboard built as a React prototype for the ServiceNow Client Portal Engineer evaluation.

## Running Locally

**Requirements:** Node.js 18+ (run `node --version` to confirm)

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

The app loads mock data after a simulated 1.5s async delay — you'll see skeleton loading states before data renders. Use the **"Simulate error"** toggle in the top-right to exercise all error states across every panel.

## Assumptions

1. **No live ServiceNow instance available** — the prototype uses mock data with a simulated async fetch to demonstrate the full data lifecycle (loading → data → error).
2. **Single org/tenant view** — the dashboard shows one organization's compliance posture. Multi-tenant scoping would be handled server-side.
3. **Compliance framework is SOC 2 Type II** — chosen as representative. The framework label and scoring methodology are easily parameterized.
4. **Score is a composite** — in production, the compliance score would be computed server-side from control evaluations. The prototype treats it as an opaque 0–100 value.
5. **Actions are optimistic** — dismissing or acknowledging a recommended action is local UI state only. In production this would POST to a ServiceNow record.
6. **No authentication** — a production portal would gate this view behind SSO (ServiceNow Service Portal session or OIDC).

## Component Hierarchy

```
App
├── Sidebar                      # Navigation, org identity
├── Topbar                       # Page title, refresh, dev controls
├── ErrorBanner                  # Full-page error (shown when all data fails)
└── DashboardGrid
    ├── ComplianceScoreCard      # Animated arc gauge, grade, trend
    ├── SecuritySummaryPanel     # Vuln counts, patch bar, threat indicators
    ├── RecommendedActions       # Prioritized action items with dismiss/ack
    └── FindingsList             # Filterable, expandable findings table
```

## Data Contract

See `src/data/mockData.js` for full JSDoc types. Summary:

| Shape | Key fields |
|---|---|
| `ComplianceScore` | `score`, `grade`, `trend`, `trendDelta`, `framework`, `lastUpdated` |
| `SecuritySummary` | `openVulnerabilities{critical,high,medium,low}`, `patchCompliance`, `lastScanAt` |
| `Finding` | `id`, `title`, `severity`, `status`, `affectedResource`, `category`, `discoveredAt` |
| `RecommendedAction` | `id`, `title`, `priority`, `impact`, `effort`, `category`, `dueDate`, `overdue` |

The `useDashboardData` hook is the single integration point. Replacing the mock with a real fetch requires changing only that hook.

## State Handling

Every panel handles three states independently:
- **Loading**: skeleton shimmer (shape-accurate, no layout shift)
- **Error**: inline error with retry CTA
- **Empty**: contextual empty state with optional action

This means a partial failure (e.g., recommendations service down) degrades gracefully — other panels still render.

## Major Tradeoffs

| Decision | Rationale |
|---|---|
| Single `useDashboardData` hook for all data | Matches how ServiceNow's REST API would return a single GlideRecord-based response. Avoids waterfall requests. Could split per-section if APIs are independent. |
| Pure CSS, no component library | Keeps dependencies minimal and makes ServiceNow adaptation easier (no conflicting style systems). |
| Client-side filtering on findings | Acceptable for typical finding volumes (<500). For large datasets, server-side pagination with `sysparm_limit`/`sysparm_offset` would be needed. |
| Local state for dismiss/acknowledge | Simplest path for prototype. Production would use optimistic UI + ServiceNow table update API. |

## What I Would Do With More Time

1. **ServiceNow adapter layer** — write a `useServiceNowDashboard` hook that calls the real REST Table API and maps the GlideRecord field names to the data contract.
2. **Pagination on findings** — infinite scroll or page controls with `sysparm_limit` query params.
3. **Date range filter** — let users scope findings and score trend to a time window.
4. **Drill-down routing** — clicking a finding ID navigates to a detail view (ServiceNow record form or a scoped app page).
5. **Accessibility audit** — proper focus management for the expandable rows, ARIA live regions for async state changes.
6. **Unit + integration tests** — see `TECHNICAL_NOTE.md` for testing approach.
7. **Animation polish** — staggered card entrance animations on load, smoother filter transitions.
