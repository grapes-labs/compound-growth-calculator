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
