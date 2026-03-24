# Technical Note: Component Structure, Data Contracts & Testing

## Component Design Principles

### 1. Isolation by concern
Each section card (`ComplianceScoreCard`, `SecuritySummaryPanel`, `FindingsList`, `RecommendedActions`) owns its rendering across all three states (loading, error, data). This is intentional: in a ServiceNow portal, sections often map to separate widget instances with independent data sources. Isolated state makes partial failures and independent refresh possible.

### 2. Props shape mirrors the API response
Each component receives a `data` prop typed exactly to the shape returned by the backend. There is no transformation layer between the hook and the component — if the API shape changes, you fix it in one place (the hook or a mapper). This pattern works well in ServiceNow where GlideRecord fields are flat and predictable.

### 3. Shared primitives for consistency
`StatusBadge`, `SeverityBadge`, `PriorityBadge`, `EmptyState`, `ErrorBanner`, and the skeleton components are shared. In a ServiceNow context, these would become reusable UI Builder components or Angular directives in the Service Portal.

---

## Data Contract

The page is driven by a single `DashboardData` object. In a real ServiceNow integration this would be composed from:

```
GET /api/now/table/x_secops_compliance_score?sysparm_query=org_id={id}&sysparm_limit=1
GET /api/now/table/x_secops_finding?sysparm_query=org_id={id}^status!=closed&sysparm_orderby=severity
GET /api/now/table/x_secops_recommendation?sysparm_query=org_id={id}^status=open
```

Or, for performance, a single Scripted REST API endpoint that aggregates all three in one round-trip:

```
GET /api/x_secops/portal/dashboard/{org_id}
```

The `useDashboardData` hook abstracts this entirely. Swapping from mock to real:

```js
// Before (mock):
const timer = setTimeout(() => { setData(MOCK_DATA); setLoading(false) }, 1500)

// After (real):
const res = await fetch(`/api/x_secops/portal/dashboard/${orgId}`, {
  headers: { 'X-UserToken': getSessionToken() }
})
if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
setData(await res.json())
```

---

## ServiceNow Translation

### GlideRecord / REST API Mapping

Each data contract shape maps to specific ServiceNow tables and APIs:

#### `ComplianceScore` ← `sn_compliance_policy_statement` + `sn_grc_indicator`
The score is a computed value. In a real implementation, a Scripted REST endpoint would query `sn_grc_indicator` filtered by `content.applicable_regulation` for the org's assigned framework (e.g. SOC 2) and aggregate pass/fail percentages.

```javascript
// server_script.js (Service Portal widget) or Scripted REST
var ga = new GlideAggregate('sn_grc_indicator_result');
ga.addQuery('indicator.content.applicable_regulation', frameworkSysId);
ga.addQuery('state', 'pass');
ga.addAggregate('COUNT');
var passCount = ga.getAggregate('COUNT');
// score = Math.round((passCount / totalCount) * 100)
```

#### `Finding[]` ← `sn_si_incident` or custom `x_secops_finding`
Drift/finding items map to Security Incidents (`sn_si_incident`) or a custom scoped app table. Key field mappings:

| Contract field | GlideRecord field |
|---|---|
| `id` | `number` |
| `title` | `short_description` |
| `severity` | `severity` (1=Critical, 2=High, 3=Medium, 4=Low) |
| `status` | `state` (1=Open, 2=In Progress, 6=Resolved) |
| `affectedResource` | `cmdb_ci.name` + `cmdb_ci.sys_class_name` |
| `category` | `category` |
| `discoveredAt` | `sys_created_on` |

#### `SecuritySummary` ← `sn_vul_vulnerable_item` (aggregated)
Vulnerability counts are aggregated from the Vulnerability Response module:

```javascript
var severities = ['1', '2', '3', '4']; // Critical, High, Medium, Low
var counts = {};
severities.forEach(function(sev) {
  var ga = new GlideAggregate('sn_vul_vulnerable_item');
  ga.addQuery('severity', sev);
  ga.addQuery('state', '!=', 'fixed');
  ga.addAggregate('COUNT');
  ga.query();
  ga.next();
  counts[sev] = parseInt(ga.getAggregate('COUNT'));
});
```

#### `RecommendedAction[]` ← `sn_grc_task` or `task` (scoped)
Recommended actions map to GRC tasks or a custom task extension. The `effort` field would be a custom choice field; `impact` maps to `description`. `dueDate` maps to `due_date`.

#### Preferred API shape: single Scripted REST aggregator
Rather than four separate REST calls, a single Scripted REST Resource aggregates all four shapes server-side:

```
GET /api/x_secops/portal/dashboard/{org_id}
→ returns { complianceScore, findings, securitySummary, recommendedActions }
```

This avoids waterfall requests, lets the server cache aggressively (short TTL), and matches the single-hook pattern in the prototype.

---

### Service Portal (AngularJS widgets)
- Each card component becomes a widget with its own `client_script.js`, `server_script.js`, and HTML template.
- `server_script` populates `data.*` fields via the GlideRecord mappings above.
- `client_script` handles UI state (filters, expanded rows) and calls `server.update()` for acknowledge/dismiss actions.
- Widget options (`org_id`, `framework`) are passed via the widget instance configuration panel.

**Animation in widgets:** The arc gauge's `requestAnimationFrame` loop must be replaced with `$interval` (AngularJS's digest-cycle-aware timer). The `link` function in a custom directive handles the SVG manipulation:
```javascript
c.link = function(scope, el) {
  var frame = 0, target = scope.data.score;
  var interval = $interval(function() {
    frame++;
    // same ease-out cubic, update SVG strokeDasharray via el[0].querySelector
    if (frame >= 60) $interval.cancel(interval);
  }, 16);
};
```

**CSS encapsulation:** Service Portal widgets share a single global stylesheet. The prototype's CSS custom properties (e.g. `--color-critical`) may collide with other widgets or the portal theme. Mitigations:
- Prefix all variables: `--sp-secops-color-critical` instead of `--color-critical`.
- Scope all selectors to the widget's root class: `.widget-secops-dashboard .badge--critical { ... }` instead of `.badge--critical { ... }`.
- Avoid `!important` — it cannot be overridden by portal theme SCSS and causes maintenance problems.
- Use `$sp.getCSSVariables()` in the server script to inherit portal theme colors where appropriate, rather than hardcoding hex values.

### Next UI Framework (UI Builder / Now Components)
- Each card becomes a Now Component built with `@servicenow/now-ui-bootstrap`.
- Properties map directly to the data contract shapes above.
- Actions (`ACKNOWLEDGE_ACTION`, `DISMISS_ACTION`) are dispatched via the action bus and handled by a page-level action handler.
- Data resources use the REST Step configuration to call the Scripted REST endpoint above.
- The `useDashboardData` hook maps to a declarative Data Resource in UI Builder with a configurable refresh interval.

**Component substitutions for key UI patterns:**
| Prototype | Now Component equivalent |
|---|---|
| Filter chips | `now-chip-group` with `selectionType="single"` |
| Severity/status badges | `now-label` with variant and color-token props |
| Expandable finding rows | `now-accordion` or a custom `now-list-item` with `actionable` prop |
| Vuln bar segments | `now-progress-bar` with custom segment rendering |
| Effort dots | Custom Now Component (no direct equivalent) |

**CSS custom properties in Next UI:** Now Components use the Now Design System token namespace (`--now-color--primary-1`, `--now-color--negative-2`, etc.). The prototype's tokens must be remapped:
- `--color-critical` → `--now-color--negative-2`
- `--color-high` → `--now-color--warning-2`
- `--color-text-primary` → `--now-color--neutral-0`

Under the web component model, `:host` scoping replaces the global class-prefix approach needed in Service Portal.

### Key differences from pure React:
| React | ServiceNow Next UI |
|---|---|
| `useState` + `useEffect` | Declarative Data Resources + reactive properties |
| Custom hooks | Reusable Action Handlers |
| CSS modules / plain CSS | SCSS with Now Design System tokens (`--now-color--`) |
| `fetch()` | Data Resource (REST Step) or GlideRecord (server-side) |
| React Router | Now Router / portal URL parameters |
| `requestAnimationFrame` | `$interval` (Service Portal) / `requestAnimationFrame` (Next UI web components) |
| Global CSS | `:host` scoped CSS (Next UI) / prefixed global CSS (Service Portal) |

---

## Testing Approach

### Unit tests (Vitest + React Testing Library)
```
ComplianceScoreCard
  ✓ renders skeleton when loading=true
  ✓ renders error state when error prop is set
  ✓ renders score and grade from data
  ✓ calls onRetry when retry button clicked
  ✓ animates score from 0 to target value

FindingsList
  ✓ renders all findings by default
  ✓ filters by severity when chip clicked
  ✓ filters by status from dropdown
  ✓ shows empty state when no findings match filters
  ✓ expands detail row on row click
  ✓ collapses detail row on second click

RecommendedActions
  ✓ removes item from list when dismissed
  ✓ removes item from list when acknowledged
  ✓ shows ack banner with correct count
  ✓ shows empty state when all items actioned
```

### Integration tests
- Render `App` with a mock `useDashboardData` returning loading, then data, then error states.
- Verify that error banner appears at page level and retry triggers a refresh.
- Verify that each section skeleton disappears and data renders after simulated async resolution.

### Visual regression (Storybook + Chromatic or Percy)
Each component gets a Story file with three story variants: `Loading`, `WithData`, `Error`. Run visual diff on every PR to catch CSS regressions.

### ServiceNow-specific testing
- **ATF (Automated Test Framework)**: validate that server scripts return the correct GlideRecord structure.
- **Widget test**: use the `ServicePortal.getWidget` test helper to confirm client/server script binding.
- **UI Builder**: use Cypress against a dev instance to exercise the action bus and data resource flows end-to-end.

### Data-bound behavior testing
- Stub the Scripted REST endpoint with mock responses matching the contract.
- Test edge cases: score of 0, score of 100, zero findings, all findings at one severity, overdue actions.
- Test large datasets (500+ findings) to verify filter performance stays < 16ms.
