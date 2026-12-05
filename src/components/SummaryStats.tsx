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
  icon: string;
  iconClass: string;
  badgeClass: string;
  valueClass: string;
  getBadge: (row: YearlyBreakdown) => string;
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
    <div className="flex flex-col overflow-hidden rounded-xl bg-surface-container-high p-4 sm:p-5 min-w-0">
      {/* Top row: icon + badge */}
      <div className="flex items-center justify-between gap-2">
        <span aria-hidden="true" className={`material-symbols-outlined text-2xl leading-none shrink-0 ${def.iconClass}`}>
          {def.icon}
        </span>
        <span className={`rounded px-2 py-1 text-[10px] font-black whitespace-nowrap ${def.badgeClass}`}>
          {def.getBadge(row)}
        </span>
      </div>

      {/* Label — flex-1 so all value numbers sit at the same vertical position */}
      <p className="mt-3 sm:mt-5 flex-1 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
        {def.label}
      </p>

      {/* Value — whitespace-nowrap prevents the currency symbol from wrapping to a new line */}
      <p
        aria-hidden="true"
        className={`mt-1 font-headline text-xl sm:text-2xl font-extrabold tabular-nums leading-tight whitespace-nowrap overflow-hidden min-w-0 ${def.valueClass}`}
      >
        {def.format(animated)}
      </p>
      {/* Screen readers get the final value once, not every animation frame */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {def.label}: {def.format(target)}
      </p>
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
      label: 'Future Value',
      icon: 'account_balance_wallet',
      iconClass: 'text-primary',
      badgeClass: 'bg-primary/10 text-primary',
      valueClass: 'text-on-surface',
      getBadge: (row) => `IN ${row.year} YR${row.year === 1 ? '' : 'S'}`,
      getValue: (row) => row.balance,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Total Interest Earned',
      icon: 'trending_up',
      iconClass: 'text-secondary',
      badgeClass: 'bg-secondary/10 text-secondary',
      valueClass: 'text-secondary',
      getBadge: (row) => {
        if (row.totalContributed <= 0) return '+0%';
        const pct = Math.round((row.totalInterest / row.totalContributed) * 100);
        return `+${pct}%`;
      },
      getValue: (row) => row.totalInterest,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Total Contributed',
      icon: 'savings',
      iconClass: 'text-tertiary',
      badgeClass: 'bg-tertiary/10 text-tertiary',
      valueClass: 'text-on-surface',
      getBadge: (row) =>
        row.balance > 0 ? `${Math.round((row.totalContributed / row.balance) * 100)}% OF TOTAL` : '—',
      getValue: (row) => row.totalContributed,
      format: (v) => formatCurrency(v, currency),
    },
    {
      label: 'Return Multiple',
      icon: 'emoji_events',
      iconClass: 'text-primary-dim',
      badgeClass: 'bg-primary/10 text-primary',
      valueClass: 'text-primary',
      // Final balance ÷ money put in: every 1 deposited becomes X
      getBadge: () => 'VS. DEPOSITS',
      getValue: (row) =>
        row.totalContributed > 0 ? row.balance / row.totalContributed : 0,
      format: formatMultiple,
    },
  ];

  if (data.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map((def) => (
          <div
            key={def.label}
            className="overflow-hidden rounded-xl bg-surface-container-high p-4 sm:p-5 min-w-0"
          >
            <span aria-hidden="true" className={`material-symbols-outlined text-2xl leading-none ${def.iconClass}`}>
              {def.icon}
            </span>
            <p className="mt-3 sm:mt-5 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
              {def.label}
            </p>
            <p className="mt-1 font-headline text-xl sm:text-2xl font-extrabold text-on-surface-variant/40">
              —
            </p>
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
