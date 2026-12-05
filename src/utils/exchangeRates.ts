/** Exchange rates relative to EUR (1 EUR = X of each currency). */
export const EXCHANGE_RATES: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  GBP: 0.86,
  JPY: 162,
  CHF: 0.96,
  SEK: 11.2,
  NOK: 11.5,
  DKK: 7.46,
};

/** Convert a value in the display currency to EUR (for calculation input). */
export function toEur(value: number, currency: string): number {
  return value / (EXCHANGE_RATES[currency] ?? 1);
}

/** Convert a EUR value to the display currency. */
export function fromEur(value: number, currency: string): number {
  return value * (EXCHANGE_RATES[currency] ?? 1);
}

/**
 * Rounds a positive number to a "nice" value (1, 2, 2.5 or 5 × 10^n) so
 * currency-scaled slider limits and steps read naturally (e.g. ¥8,100,000 → ¥10,000,000).
 */
export function niceRound(value: number): number {
  if (value <= 0) return 0;
  const exp = Math.floor(Math.log10(value));
  const base = Math.pow(10, exp);
  const f = value / base;
  const nice = f < 1.5 ? 1 : f < 2.25 ? 2 : f < 3.5 ? 2.5 : f < 7.5 ? 5 : 10;
  return nice * base;
}
