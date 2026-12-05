import { useMemo } from 'react';
import { type YearlyBreakdown } from '../utils/compoundInterest';
import { formatInputValue } from '../utils/formatCurrency';
import { fromEur } from '../utils/exchangeRates';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface WealthMilestoneProps {
  data: YearlyBreakdown[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Next round-number goal above `balance`, in the display currency, so goals
 * read naturally in every currency (¥10,000,000 rather than ¥1,620,000).
 */
function getNextMilestone(balance: number): number {
  const steps = [1, 2.5, 5];
  let exp = Math.max(3, Math.floor(Math.log10(Math.max(balance, 1))));
  for (;;) {
    for (const s of steps) {
      const candidate = s * Math.pow(10, exp);
      if (candidate > balance) return candidate;
    }
    exp += 1;
  }
}

// ---------------------------------------------------------------------------
// WealthMilestone
// ---------------------------------------------------------------------------

export function WealthMilestone({ data }: WealthMilestoneProps) {
  const { currency } = useCurrency();

  const { finalBalance, milestone, pct } = useMemo(() => {
    if (data.length === 0) return { finalBalance: 0, milestone: 0, pct: 0 };
    const fin = fromEur(data[data.length - 1].balance, currency);
    const ms = getNextMilestone(fin);
    return { finalBalance: fin, milestone: ms, pct: Math.min(100, (fin / ms) * 100) };
  }, [data, currency]);

  if (data.length === 0) return null;

  const milestoneLabel = formatInputValue(milestone, currency);
  const years = data[data.length - 1].year;

  return (
    <section aria-labelledby="milestone-heading" className="rounded-xl bg-surface-container-low p-4 sm:p-8">
      <div className="mb-4 sm:mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 id="milestone-heading" className="font-headline text-lg font-bold text-on-surface">
            Wealth Milestone
          </h2>
          <p className="text-sm text-on-surface-variant">
            In {years} year{years === 1 ? '' : 's'} you reach{' '}
            <span className="font-semibold text-on-surface">{pct.toFixed(0)}%</span> of the next goal,{' '}
            <span className="font-semibold text-on-surface">{milestoneLabel}</span>
          </p>
        </div>
        <div className="md:text-right" aria-hidden="true">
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
        aria-label={`Wealth milestone progress toward ${milestoneLabel}`}
        className="h-4 w-full overflow-hidden rounded-full bg-surface-container-lowest"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_20px_rgba(196,161,255,0.3)] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Labels */}
      <div className="mt-4 flex justify-between gap-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
        <span>Projected: {formatInputValue(Math.round(finalBalance), currency)}</span>
        <span className="text-right">Goal: {milestoneLabel}</span>
      </div>
    </section>
  );
}
