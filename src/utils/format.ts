export const formatCurrency = (value: number, currency = 'EUR'): string =>
  new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

export const formatCurrencyCompact = (value: number, currency = 'EUR'): string =>
  new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);

export const formatPercent = (value: number): string =>
  new Intl.NumberFormat('en-IE', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value / 100);
