import { useMemo } from 'react';
import { type YearlyBreakdown } from '../utils/compoundInterest';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatCurrency';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WealthMilestoneProps {
  data: YearlyBreakdown[];
  /** Initial principal in EUR (same unit as YearlyBreakdown values). */
  initialInvestment: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getNextMilestone(balance: number): number {
  const thresholds = [
    10_000, 25_000, 50_000, 100_000, 250_000, 500_000,
    1_000_000, 2_000_000, 5_000_000, 10_000_000,
  ];
  return thresholds.find((t) => t > balance) ?? Math.ceil(balance / 10_000_000) * 10_000_000;
}

// ---------------------------------------------------------------------------
// WealthMilestone
// ---------------------------------------------------------------------------

export function WealthMilestone({ data, initialInvestment }: WealthMilestoneProps) {
  const { currency } = useCurrency();

  const { finalBalance, milestone, pct } = useMemo(() => {
    if (data.length === 0) {
      return { finalBalance: 0, milestone: getNextMilestone(initialInvestment), pct: 0 };
    }
    const fin = data[data.length - 1].balance;
    const ms = getNextMilestone(fin);
    const progress = Math.min(100, (fin / ms) * 100);
    return { finalBalance: fin, milestone: ms, pct: progress };
  }, [data, initialInvestment]);

  if (data.length === 0) return null;

  const milestoneLabel = formatCurrencyCompact(milestone, currency);

  return (
    <section className="rounded-xl bg-surface-container-low p-4 sm:p-8">
      <div className="mb-4 sm:mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h4 className="font-headline text-lg font-bold text-on-surface">Wealth Milestone</h4>
          <p className="text-sm text-on-surface-variant">
            Progress toward{' '}
            <span className="font-semibold text-on-surface">{milestoneLabel}</span>
          </p>
        </div>
        <div className="text-right">
          <span className="font-headline text-4xl font-black text-primary tabular-nums">
            {pct.toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Wealth milestone progress: ${Math.round(pct)}% toward ${milestoneLabel}`}
        className="h-4 w-full overflow-hidden rounded-full bg-surface-container-lowest"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_20px_rgba(105,246,184,0.3)] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Labels */}
      <div className="mt-4 flex justify-between text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
        <span>Start: {formatCurrency(initialInvestment, currency)}</span>
        <span>Goal: {formatCurrency(finalBalance > milestone ? finalBalance : milestone, currency)}</span>
      </div>
    </section>
  );
}
