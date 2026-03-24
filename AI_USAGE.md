# AI Usage Note

## Tools Used
- **Claude (Anthropic)** — primary implementation partner for scaffolding the project structure, component code, CSS, and documentation.

## Where AI Helped

- **Boilerplate speed** — component scaffolding, JSDoc type definitions, and repetitive badge/skeleton variants were generated quickly.
- **SVG arc math** — the compliance score gauge uses SVG circle stroke-dasharray/dashoffset math. AI correctly explained and generated the arc formula (240° sweep, rotation offset to place the gap at the bottom).
- **Mock data richness** — generating a realistic set of 10 findings and 6 recommended actions with coherent IDs, timestamps, and descriptions.
- **CSS variable system** — AI suggested a coherent design token structure (`--color-surface-1` through `--color-surface-4`) that made dark-theme styling consistent.

## What AI Got Wrong or What I Corrected

1. **Arc gauge rotation** — AI generated the SVG arc with `transform="rotate(270 72 72)"`, placing the gap at the top of the circle. Standard gauges (speedometers, compliance dials) place the gap at the bottom. I corrected it to `rotate(150 72 72)`, which starts the arc at the 8 o'clock position and ends at 4 o'clock, leaving the gap centered at the bottom. The math: a 240° arc starting at 150° covers 150° → 390° (= 30°), gap centered at 270° (bottom). Without this correction the visual read of "0 at top" is backwards from user intuition.

2. **Over-engineered state** — The first draft split `loading`/`error`/`data` into a separate `useReducer` with five action types. I simplified it to three `useState` calls — the complexity wasn't warranted for this scope.

3. **Overuse of external libraries** — The initial suggestion included `recharts` for the gauge. I rejected this and implemented the SVG arc natively to keep dependencies minimal and make ServiceNow adaptation easier.

4. **CSS specificity collisions** — Generated CSS for badge modifier classes used `&&` doubled selectors (a CSS Modules pattern). I flattened these to single-class selectors since we're using plain CSS.

5. **Missing empty state for filtered findings** — AI generated the filter UI but didn't wire up the empty state for the "no results" case. I added the `EmptyState` component render when `filtered.length === 0`.

6. **Missing `VulnCounts` typedef** — AI generated `SecuritySummary` with `@property {VulnCounts} openVulnerabilities` but never defined the `VulnCounts` typedef above it. VS Code would show an unresolved type warning. I added the missing `@typedef {Object} VulnCounts` with its four properties (`critical`, `high`, `medium`, `low`). This is an example of why AI-generated type annotations require review — they reference types that were never emitted.

7. **Generic aesthetic** — The first generated stylesheet used Inter font, purple gradient headers (`background: linear-gradient(135deg, #6366f1, #8b5cf6)`), and white card backgrounds — the default AI-generated dashboard look. This is visually identical to dozens of auto-generated dashboards and signals no design judgment. I replaced it with IBM Plex Sans/Mono (technical, enterprise-appropriate), a near-black background (`#0c0e12`), and a layered dark surface system (`--color-surface-1` through `--color-surface-4`) inspired by Bloomberg Terminal / Grafana aesthetics — appropriate for a security operations context where operators work with this for hours at a time.

## What I Validated

- All three states (loading, error, data) manually tested using the "Simulate error" toggle in the dev toolbar.
- Filter combinations (severity × status) checked for correctness and empty state coverage.
- Accessibility: heading hierarchy, button labels, ARIA `role="status"` on skeletons, `aria-label` on icon buttons.
- SVG arc gauge verified at score = 0, 50, 74, 100 edge values.
