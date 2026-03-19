# Design System & Coding Conventions

> Claude must read this file before writing any component in this project.

---

## Styling — Tailwind CSS, Dark Theme

- **Dark theme by default.** Background layers use `bg-gray-950`, `bg-gray-900`, `bg-gray-800` (deepest → surface → elevated).
- Cards and panels use `bg-gray-900 border border-gray-800 rounded-2xl`.
- Body text: `text-gray-100`. Secondary/muted text: `text-gray-400`. Disabled: `text-gray-600`.
- Never use inline styles or CSS modules. All styling through Tailwind utility classes.

## Accent Color Palette — Teal / Emerald

| Role | Class |
|---|---|
| Primary action / CTA | `bg-teal-500 hover:bg-teal-400` |
| Primary text accent | `text-teal-400` |
| Positive / gain | `text-emerald-400` |
| Negative / loss | `text-red-400` |
| Focus ring | `focus:ring-2 focus:ring-teal-500` |
| Gradient highlight | `from-teal-500 to-emerald-400` |

Avoid other accent hues (blue, violet, etc.) unless explicitly requested.

---

## React — Functional Components & Hooks

- **Always use functional components.** No class components.
- Derive all state logic from hooks (`useState`, `useReducer`, `useMemo`, `useCallback`, `useEffect`).
- Co-locate hooks with the component that owns the state; lift only when two or more siblings need it.
- Prefer `useMemo` for expensive derived values (e.g. chart data transforms, formatted totals).
- Keep components focused — if JSX exceeds ~150 lines, extract a named sub-component.

---

## TypeScript

- Every component must have an explicit `interface` or `type` for its props, defined above the component.
- Prefer `interface` for object shapes, `type` for unions and aliases.
- No `any`. Use `unknown` with a type-guard, or model the actual shape.
- Export prop interfaces when the parent needs to construct them (e.g. `export interface ChartDataPoint`).

```tsx
// Good
interface ContributionCardProps {
  label: string;
  value: number;
  trend?: number; // percentage change, optional
}

export function ContributionCard({ label, value, trend }: ContributionCardProps) { … }
```

---

## Data Visualisation — Recharts

- **Recharts is the only charting library.** Do not introduce Chart.js, Victory, D3, or others.
- Wrap every chart in a `<ResponsiveContainer width="100%" height={height}>`.
- Default chart height: `300` for standard cards, `400` for full-width sections.
- Use teal/emerald for primary series, gray-600 for secondary/reference series.
- Always provide a `<Tooltip>` with a custom `formatter` that calls the monetary formatter (see below).
- Axes: `stroke="#4b5563"` (gray-600), `tick={{ fill: '#9ca3af', fontSize: 12 }}`.
- No chart borders or heavy grid lines — use `strokeDasharray="3 3"` on `<CartesianGrid>` with `stroke="#374151"`.

```tsx
<CartesianGrid strokeDasharray="3 3" stroke="#374151" />
<XAxis dataKey="year" stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 12 }} />
<YAxis stroke="#4b5563" tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={formatCurrency} />
```

---

## Monetary Formatting — `Intl.NumberFormat`

All monetary values must be formatted with `Intl.NumberFormat`. Define and reuse this utility:

```ts
// utils/format.ts
export const formatCurrency = (value: number, currency = 'USD'): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

export const formatCurrencyCompact = (value: number, currency = 'USD'): string =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);

export const formatPercent = (value: number): string =>
  new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value / 100);
```

- Never use `.toFixed()`, string concatenation, or manual thousand-separators for displayed values.
- Use `formatCurrencyCompact` on chart axes and tooltips where space is limited.
- Use `formatCurrency` for cards, tables, and summary figures.

---

## Component Checklist

Before committing any component, verify:

- [ ] Props interface defined and exported if needed
- [ ] No `any` types
- [ ] All colours use the teal/emerald palette above
- [ ] Monetary values use `formatCurrency` / `formatCurrencyCompact`
- [ ] Charts use Recharts with `ResponsiveContainer` and styled axes
- [ ] No inline styles
- [ ] Component is functional with hooks only
