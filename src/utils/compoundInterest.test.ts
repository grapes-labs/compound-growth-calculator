import { describe, it, expect } from 'vitest';
import {
  calculateFutureValue,
  calculateYearlyBreakdown,
  delayPenalty,
} from './compoundInterest';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Round to nearest cent to avoid floating-point noise in assertions. */
const cents = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// calculateFutureValue
// ---------------------------------------------------------------------------

describe('calculateFutureValue', () => {
  it('returns the principal unchanged when years = 0', () => {
    expect(calculateFutureValue(10_000, 500, 0.07, 0)).toBe(10_000);
  });

  it('computes pure lump-sum growth with no contributions', () => {
    // $10,000 at 12% annually for 1 year, compounded monthly
    // = 10000 * (1 + 0.01)^12 ≈ 11268.25
    const result = cents(calculateFutureValue(10_000, 0, 0.12, 1));
    expect(result).toBe(11_268.25);
  });

  it('computes pure contribution stream with no principal', () => {
    // $100/month at 0% for 12 months = $1,200
    const result = calculateFutureValue(0, 100, 0, 1);
    expect(result).toBeCloseTo(1_200, 2);
  });

  it('handles a 0% return rate correctly (contributions only accumulate linearly)', () => {
    // $5,000 principal + $200/month × 24 months, 0% return
    const result = calculateFutureValue(5_000, 200, 0, 2);
    expect(result).toBeCloseTo(5_000 + 200 * 24, 2);
  });

  it('grows with both principal and contributions over 10 years at 7%', () => {
    // Known reference: $10k principal + $500/month, 7% annual, 10 years
    // Should be roughly ~$95k–$97k (validates order-of-magnitude)
    const result = calculateFutureValue(10_000, 500, 0.07, 10);
    expect(result).toBeGreaterThan(85_000);
    expect(result).toBeLessThan(110_000);
  });

  it('produces larger values for longer horizons (monotonically increasing)', () => {
    const fv10 = calculateFutureValue(10_000, 300, 0.07, 10);
    const fv20 = calculateFutureValue(10_000, 300, 0.07, 20);
    const fv30 = calculateFutureValue(10_000, 300, 0.07, 30);
    expect(fv20).toBeGreaterThan(fv10);
    expect(fv30).toBeGreaterThan(fv20);
  });

  it('produces larger values for higher rates', () => {
    const low  = calculateFutureValue(10_000, 500, 0.04, 20);
    const high = calculateFutureValue(10_000, 500, 0.10, 20);
    expect(high).toBeGreaterThan(low);
  });
});

// ---------------------------------------------------------------------------
// calculateYearlyBreakdown
// ---------------------------------------------------------------------------

describe('calculateYearlyBreakdown', () => {
  it('returns an array with one entry per year', () => {
    const result = calculateYearlyBreakdown(10_000, 500, 0.07, 10);
    expect(result).toHaveLength(10);
  });

  it('year values are sequential starting at 1', () => {
    const result = calculateYearlyBreakdown(5_000, 200, 0.05, 5);
    result.forEach((row, i) => expect(row.year).toBe(i + 1));
  });

  it('totalContributed = principal + (monthlyContribution × 12 × year)', () => {
    const principal = 5_000;
    const monthly = 300;
    const result = calculateYearlyBreakdown(principal, monthly, 0.07, 5);

    result.forEach(({ year, totalContributed }) => {
      expect(cents(totalContributed)).toBe(principal + monthly * 12 * year);
    });
  });

  it('totalInterest = balance − totalContributed', () => {
    const result = calculateYearlyBreakdown(8_000, 400, 0.06, 10);
    result.forEach(({ balance, totalContributed, totalInterest }) => {
      expect(cents(totalInterest)).toBeCloseTo(balance - totalContributed, 2);
    });
  });

  it('balance at year N matches calculateFutureValue for the same N', () => {
    const principal = 10_000;
    const monthly = 500;
    const rate = 0.07;
    const years = 15;

    const breakdown = calculateYearlyBreakdown(principal, monthly, rate, years);

    for (const { year, balance } of breakdown) {
      const fv = calculateFutureValue(principal, monthly, rate, year);
      expect(balance).toBeCloseTo(fv, 6);
    }
  });

  it('interest earned grows over time (interest accelerates)', () => {
    const result = calculateYearlyBreakdown(10_000, 500, 0.07, 20);
    // Each year's interest earned that year should be larger than the last
    // (i.e. the difference between consecutive totalInterest values increases)
    const annualInterestEarned = result.map(({ totalInterest }, i) =>
      i === 0 ? totalInterest : totalInterest - result[i - 1].totalInterest,
    );
    for (let i = 1; i < annualInterestEarned.length; i++) {
      expect(annualInterestEarned[i]).toBeGreaterThan(annualInterestEarned[i - 1]);
    }
  });

  it('returns an empty array for 0 years', () => {
    expect(calculateYearlyBreakdown(10_000, 500, 0.07, 0)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// delayPenalty
// ---------------------------------------------------------------------------

describe('delayPenalty', () => {
  it('returns zero cost when delay is 0', () => {
    const result = delayPenalty(10_000, 500, 0.07, 30, 0);
    expect(result.costOfDelay).toBeCloseTo(0, 6);
    expect(result.percentageLost).toBeCloseTo(0, 6);
    expect(result.balanceIfStartNow).toBeCloseTo(result.balanceIfDelayed, 6);
  });

  it('balanceIfStartNow > balanceIfDelayed when delay > 0', () => {
    const result = delayPenalty(10_000, 500, 0.07, 30, 5);
    expect(result.balanceIfStartNow).toBeGreaterThan(result.balanceIfDelayed);
  });

  it('costOfDelay = balanceIfStartNow − balanceIfDelayed', () => {
    const result = delayPenalty(10_000, 500, 0.07, 30, 5);
    expect(cents(result.costOfDelay)).toBeCloseTo(
      result.balanceIfStartNow - result.balanceIfDelayed,
      2,
    );
  });

  it('percentageLost is between 0 and 100', () => {
    const result = delayPenalty(10_000, 500, 0.07, 30, 10);
    expect(result.percentageLost).toBeGreaterThan(0);
    expect(result.percentageLost).toBeLessThan(100);
  });

  it('a longer delay causes a larger cost', () => {
    const short = delayPenalty(10_000, 500, 0.07, 30, 3);
    const long  = delayPenalty(10_000, 500, 0.07, 30, 10);
    expect(long.costOfDelay).toBeGreaterThan(short.costOfDelay);
    expect(long.percentageLost).toBeGreaterThan(short.percentageLost);
  });

  it('balanceIfDelayed = principal when delay exceeds total horizon', () => {
    // 5-year delay on a 3-year horizon → reducedYears = 0 → returns principal
    const result = delayPenalty(10_000, 500, 0.07, 3, 5);
    expect(result.balanceIfDelayed).toBe(10_000);
  });

  it('higher return rates amplify the cost of delay', () => {
    const lowRate  = delayPenalty(10_000, 500, 0.04, 30, 5);
    const highRate = delayPenalty(10_000, 500, 0.10, 30, 5);
    expect(highRate.costOfDelay).toBeGreaterThan(lowRate.costOfDelay);
  });
});
