import { useCountUp } from '../hooks/useCountUp';
import { type YearlyBreakdown } from '../utils/compoundInterest';
import { formatCurrency } from '../utils/formatCurrency';
import { formatMultiple } from '../utils/format';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SummaryStatsProps {
  data: YearlyBreakdown[];
}

interface StatCardDef {
  label: string;
  description: string;
  accentClass: string;
  accentBarClass: string;
  getValue: (row: YearlyBreakdown) => number;
  format: (v: number) => string;
}

// ---------------------------------------------------------------------------
// StatCard sub-component
// ---------------------------------------------------------------------------

interface StatCardProps {
  def: StatCardDef;
  row: YearlyBreakdown;
}

function StatCard({ def, row }: StatCardProps) {
  const target = def.getValue(row);
  const animated = useCountUp(target);

  return (
    <div className="relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-gray-900">
      {/* Accent bar */}
      <div className={`absolute left-0 right-0 top-0 h-0.5 ${def.accentBarClass}`} />

      {/* Label */}
      <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {def.label}
      </p>

      {/* Animated value */}
      <p
        aria-live="polite"
        aria-atomic="true"
        className={`mt-3 text-2xl font-semibold tabular-nums leading-none ${def.accentClass}`}
      >
        {def.format(animated)}
      </p>

      {/* Description */}
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{def.description}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SummaryStats
// ---------------------------------------------------------------------------

export function SummaryStats({ data }: SummaryStatsProps) {
  const { currency } = useCurrency();

  const CARDS: StatCardDef[] = [
    {
      label: 'Final Balance',
      description: 'Total portfolio value at end of horizon',
      accentClass: 'text-teal-700 dark:text-teal-400',
      accentBarClass: 'bg-teal-500',
      getValue: (row) => row.balance,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Total Contributed',
      description: 'Principal + all monthly contributions',
      accentClass: 'text-gray-900 dark:text-gray-100',
      accentBarClass: 'bg-gray-600',
      getValue: (row) => row.totalContributed,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Interest Earned',
      description: 'Pure compound growth above contributions',
      accentClass: 'text-emerald-700 dark:text-emerald-400',
      accentBarClass: 'bg-emerald-500',
      getValue: (row) => row.totalInterest,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Return Multiple',
      description: 'Interest earned per unit contributed',
      accentClass: 'text-emerald-700 dark:text-emerald-400',
      accentBarClass: 'bg-gradient-to-r from-teal-500 to-emerald-400',
      getValue: (row) =>
        row.totalContributed > 0 ? row.totalInterest / row.totalContributed : 0,
      format: formatMultiple,
    },
  ];

  if (data.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map((def) => (
          <div
            key={def.label}
            className="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-gray-900"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {def.label}
            </p>
            <p className="mt-3 text-2xl font-semibold text-gray-400 dark:text-gray-500">—</p>
          </div>
        ))}
      </div>
    );
  }

  const lastRow = data[data.length - 1];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {CARDS.map((def) => (
        <StatCard key={def.label} def={def} row={lastRow} />
      ))}
    </div>
  );
}
