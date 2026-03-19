/**
 * Compound interest calculation utilities.
 * All monetary inputs/outputs are plain numbers (no formatting applied here).
 * Use src/utils/format.ts to display values.
 */

export interface YearlyBreakdown {
  year: number;
  balance: number;
  totalContributed: number;
  totalInterest: number;
}

export interface DelayPenalty {
  /** Balance if investing starts now (at year 0). */
  balanceIfStartNow: number;
  /** Balance if investing starts after `delayYears`. */
  balanceIfDelayed: number;
  /** Absolute dollar cost of the delay. */
  costOfDelay: number;
  /** Percentage of wealth lost due to delay. */
  percentageLost: number;
}

/**
 * Computes the future value of a lump-sum principal plus recurring monthly
 * contributions compounded monthly.
 *
 * @param principal       - Initial lump sum (USD)
 * @param monthlyContribution - Amount added each month (USD)
 * @param annualRate      - Expected annual return as a decimal (e.g. 0.07 for 7%)
 * @param years           - Investment horizon in years
 * @returns Final balance after `years` years
 */
export function calculateFutureValue(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  years: number,
): number {
  if (years <= 0) return principal;

  const monthlyRate = annualRate / 12;
  const months = years * 12;

  // Lump-sum compound growth
  const principalGrowth = principal * Math.pow(1 + monthlyRate, months);

  // Future value of a series (annuity) for monthly contributions
  const contributionGrowth =
    monthlyRate === 0
      ? monthlyContribution * months
      : monthlyContribution * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

  return principalGrowth + contributionGrowth;
}

/**
 * Returns a year-by-year breakdown of balance, total contributed, and
 * total interest earned — one entry per year from year 1 to `years`.
 *
 * @param principal           - Initial lump sum (USD)
 * @param monthlyContribution - Amount added each month (USD)
 * @param annualRate          - Expected annual return as a decimal (e.g. 0.07 for 7%)
 * @param years               - Investment horizon in years
 * @returns Array of yearly snapshots sorted ascending by year
 */
export function calculateYearlyBreakdown(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  years: number,
): YearlyBreakdown[] {
  const breakdown: YearlyBreakdown[] = [];
  const annualContribution = monthlyContribution * 12;

  for (let year = 1; year <= years; year++) {
    const balance = calculateFutureValue(principal, monthlyContribution, annualRate, year);
    const totalContributed = principal + annualContribution * year;
    const totalInterest = balance - totalContributed;

    breakdown.push({ year, balance, totalContributed, totalInterest });
  }

  return breakdown;
}

/**
 * Quantifies the cost of delaying the start of investing by `delayYears`.
 * Both scenarios invest for the same *total* horizon; the delayed scenario
 * simply has fewer years in the market.
 *
 * Example: horizon = 30 years, delayYears = 5
 *   - "start now"  → invests for 30 years
 *   - "start late" → invests for 25 years
 *
 * @param principal           - Initial lump sum (USD)
 * @param monthlyContribution - Monthly contribution amount (USD)
 * @param annualRate          - Expected annual return as a decimal (e.g. 0.07 for 7%)
 * @param totalHorizonYears   - Total time horizon in years (from today)
 * @param delayYears          - Number of years by which the start is delayed
 * @returns Breakdown of the financial cost of the delay
 */
export function delayPenalty(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  totalHorizonYears: number,
  delayYears: number,
): DelayPenalty {
  const balanceIfStartNow = calculateFutureValue(
    principal,
    monthlyContribution,
    annualRate,
    totalHorizonYears,
  );

  const reducedYears = Math.max(0, totalHorizonYears - delayYears);
  const balanceIfDelayed = calculateFutureValue(
    principal,
    monthlyContribution,
    annualRate,
    reducedYears,
  );

  const costOfDelay = balanceIfStartNow - balanceIfDelayed;
  const percentageLost =
    balanceIfStartNow > 0 ? (costOfDelay / balanceIfStartNow) * 100 : 0;

  return { balanceIfStartNow, balanceIfDelayed, costOfDelay, percentageLost };
}
