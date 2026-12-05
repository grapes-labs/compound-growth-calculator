import { useMemo } from 'react';
import { type Scenario } from '../types/scenario';
import { calculateYearlyBreakdown } from '../utils/compoundInterest';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMultiple, formatPercent } from '../utils/format';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScenarioComparisonTableProps {
  scenarios: Scenario[];
}

interface ComputedScenario {
  scenario: Scenario;
  finalBalance: number;
  totalContributed: number;
  totalInterest: number;
  returnMultiple: number;
}

interface RowDef {
  label: string;
  section: 'params' | 'results';
  getValue: (c: ComputedScenario) => number;
  format: (v: number, currency: string) => string;
  highlightMax?: boolean;
}

// ---------------------------------------------------------------------------
// Row definitions
// ---------------------------------------------------------------------------

const ROWS: RowDef[] = [
  {
    label: 'Initial Investment',
    section: 'params',
    getValue: (c) => c.scenario.inputs.initialInvestment,
    format: (v, currency) => formatCurrency(v, currency),
  },
  {
    label: 'Monthly Contribution',
    section: 'params',
    getValue: (c) => c.scenario.inputs.monthlyContribution,
    format: (v, currency) => formatCurrency(v, currency),
  },
  {
    label: 'Annual Return Rate',
    section: 'params',
    getValue: (c) => c.scenario.inputs.annualReturnRate,
    format: (v, _currency) => formatPercent(v),
  },
  {
    label: 'Time Horizon',
    section: 'params',
    getValue: (c) => c.scenario.inputs.horizonYears,
    format: (v, _currency) => `${v} yr${v === 1 ? '' : 's'}`,
  },
  {
    label: 'Final Balance',
    section: 'results',
    getValue: (c) => c.finalBalance,
    format: (v, currency) => formatCurrency(v, currency),
    highlightMax: true,
  },
  {
    label: 'Total Contributed',
    section: 'results',
    getValue: (c) => c.totalContributed,
    format: (v, currency) => formatCurrency(v, currency),
  },
  {
    label: 'Interest Earned',
    section: 'results',
    getValue: (c) => c.totalInterest,
    format: (v, currency) => formatCurrency(v, currency),
    highlightMax: true,
  },
  {
    label: 'Return Multiple',
    section: 'results',
    getValue: (c) => c.returnMultiple,
    format: (v, _currency) => formatMultiple(v),
    highlightMax: true,
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function computeScenario(scenario: Scenario): ComputedScenario {
  const rows = calculateYearlyBreakdown(
    scenario.inputs.initialInvestment,
    scenario.inputs.monthlyContribution,
    scenario.inputs.annualReturnRate / 100,
    scenario.inputs.horizonYears,
  );
  const last = rows[rows.length - 1];
  const totalContributed = last?.totalContributed ?? scenario.inputs.initialInvestment;
  const totalInterest = last?.totalInterest ?? 0;
  return {
    scenario,
    finalBalance: last?.balance ?? scenario.inputs.initialInvestment,
    totalContributed,
    totalInterest,
    returnMultiple: totalContributed > 0 ? (last?.balance ?? 0) / totalContributed : 0,
  };
}

// ---------------------------------------------------------------------------
// ScenarioComparisonTable
// ---------------------------------------------------------------------------

export function ScenarioComparisonTable({ scenarios }: ScenarioComparisonTableProps) {
  const computed = useMemo(() => scenarios.map(computeScenario), [scenarios]);
  const { currency } = useCurrency();

  const paramRows = ROWS.filter((r) => r.section === 'params');
  const resultRows = ROWS.filter((r) => r.section === 'results');

  return (
    <div className="rounded-xl bg-surface-container-high p-6">
      <h2 className="mb-5 font-headline text-base font-semibold text-on-surface">
        Side-by-Side Comparison
      </h2>

      <div className="overflow-x-auto">
        <table
          className="w-full min-w-[480px] border-collapse text-sm"
          aria-label="Side-by-side scenario comparison"
        >
          <thead>
            <tr>
              <th
                scope="col"
                className="w-44 pb-3 text-left text-xs font-medium uppercase tracking-wider text-on-surface-variant"
              />
              {computed.map(({ scenario }) => (
                <th key={scenario.id} scope="col" className="pb-3 text-right text-xs font-medium">
                  <span className="flex items-center justify-end gap-1.5">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: scenario.color }}
                    />
                    <span className="text-on-surface-variant">{scenario.name}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            <SectionDivider label="Parameters" colSpan={computed.length + 1} />
            {paramRows.map((row) => (
              <TableRow key={row.label} row={row} computed={computed} currency={currency} />
            ))}

            <SectionDivider label="Results" colSpan={computed.length + 1} />
            {resultRows.map((row) => (
              <TableRow key={row.label} row={row} computed={computed} currency={currency} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SectionDivider({ label, colSpan }: { label: string; colSpan: number }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="border-t border-outline-variant/40 pb-2 pt-4 text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
      >
        {label}
      </td>
    </tr>
  );
}

interface TableRowProps {
  row: RowDef;
  computed: ComputedScenario[];
  currency: string;
}

function TableRow({ row, computed, currency }: TableRowProps) {
  const values = computed.map((c) => row.getValue(c));
  const maxValue = row.highlightMax ? Math.max(...values) : -Infinity;

  return (
    <tr className="border-t border-outline-variant/30 transition-colors hover:bg-surface-variant/20">
      <td className="py-2.5 pr-4 text-xs font-medium text-on-surface-variant">{row.label}</td>

      {computed.map((c, i) => {
        const value = values[i];
        const isBest = row.highlightMax && value === maxValue && computed.length > 1;
        return (
          <td key={c.scenario.id} className="py-2.5 pl-4 text-right tabular-nums">
            <span
              className={
                isBest
                  ? 'font-semibold text-primary'
                  : 'font-normal text-on-surface'
              }
            >
              {row.format(value, currency)}
            </span>
            {isBest && (
              <span className="ml-1.5 text-xs text-primary" aria-label="best performing scenario">
                ↑
              </span>
            )}
          </td>
        );
      })}
    </tr>
  );
}
