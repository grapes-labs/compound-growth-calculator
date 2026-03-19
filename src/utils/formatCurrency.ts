import { EXCHANGE_RATES } from './exchangeRates';

/** Natural locale for each supported currency. */
const CURRENCY_LOCALES: Record<string, string> = {
  EUR: 'de-DE',
  USD: 'en-US',
  GBP: 'en-GB',
  JPY: 'ja-JP',
  CHF: 'de-CH',
  SEK: 'sv-SE',
  NOK: 'nb-NO',
  DKK: 'da-DK',
};

/**
 * Converts a EUR-based value to the display currency and formats it.
 * Used for all calculation outputs (summary cards, chart tooltips, tables).
 */
export function formatCurrency(eurValue: number, currency: string): string {
  const locale = CURRENCY_LOCALES[currency] ?? 'de-DE';
  const rate = EXCHANGE_RATES[currency] ?? 1;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(eurValue * rate);
}

/**
 * Compact variant for chart axes — converts EUR → display currency.
 */
export function formatCurrencyCompact(eurValue: number, currency: string): string {
  const locale = CURRENCY_LOCALES[currency] ?? 'de-DE';
  const rate = EXCHANGE_RATES[currency] ?? 1;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(eurValue * rate);
}

/**
 * Formats a value that is already in the display currency — no EUR conversion.
 * Used for form input labels and slider range endpoints.
 */
export function formatInputValue(value: number, currency: string): string {
  const locale = CURRENCY_LOCALES[currency] ?? 'de-DE';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}
