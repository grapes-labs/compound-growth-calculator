import { createContext, useContext, useState, type ReactNode } from 'react';

export type CurrencyCode = 'EUR' | 'USD' | 'GBP' | 'JPY' | 'CHF' | 'SEK' | 'NOK' | 'DKK';

export interface CurrencyOption {
  code: CurrencyCode;
  label: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'EUR', label: 'EUR €' },
  { code: 'USD', label: 'USD $' },
  { code: 'GBP', label: 'GBP £' },
  { code: 'JPY', label: 'JPY ¥' },
  { code: 'CHF', label: 'CHF Fr' },
  { code: 'SEK', label: 'SEK kr' },
  { code: 'NOK', label: 'NOK kr' },
  { code: 'DKK', label: 'DKK kr' },
];

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function getInitialCurrency(): CurrencyCode {
  const stored = localStorage.getItem('currency');
  if (CURRENCIES.some((c) => c.code === stored)) return stored as CurrencyCode;
  return 'EUR';
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(getInitialCurrency);

  function setCurrency(newCurrency: CurrencyCode) {
    setCurrencyState(newCurrency);
    localStorage.setItem('currency', newCurrency);
  }

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
}
