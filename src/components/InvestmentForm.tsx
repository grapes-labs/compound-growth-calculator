import { useId } from 'react';
import { formatInputValue } from '../utils/formatCurrency';
import { formatPercent } from '../utils/format';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InvestmentInputs {
  initialInvestment: number;   // in selected currency, 0 – 50 000
  monthlyContribution: number; // in selected currency, 0 – 5 000
  annualReturnRate: number;    // 1 – 15  (stored as percentage, e.g. 7 = 7%)
  horizonYears: number;        // 1 – 40
}

interface FieldConfig {
  key: keyof InvestmentInputs;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number, currency: string) => string;
}

interface InvestmentFormProps {
  values: InvestmentInputs;
  onChange: (updated: InvestmentInputs) => void;
}

// ---------------------------------------------------------------------------
// Field config
// ---------------------------------------------------------------------------

const FIELDS: FieldConfig[] = [
  {
    key: 'initialInvestment',
    label: 'Initial Investment',
    min: 0,
    max: 50_000,
    step: 500,
    format: (v, currency) => formatInputValue(v, currency),
  },
  {
    key: 'monthlyContribution',
    label: 'Monthly Contribution',
    min: 0,
    max: 5_000,
    step: 50,
    format: (v, currency) => formatInputValue(v, currency),
  },
  {
    key: 'annualReturnRate',
    label: 'Annual Return Rate',
    min: 1,
    max: 15,
    step: 0.5,
    format: (v, _currency) => formatPercent(v),
  },
  {
    key: 'horizonYears',
    label: 'Time Horizon',
    min: 1,
    max: 40,
    step: 1,
    format: (v, _currency) => `${v} yr${v === 1 ? '' : 's'}`,
  },
];

// ---------------------------------------------------------------------------
// SliderField sub-component
// ---------------------------------------------------------------------------

interface SliderFieldProps {
  config: FieldConfig;
  value: number;
  currency: string;
  onChange: (value: number) => void;
}

function SliderField({ config, value, currency, onChange }: SliderFieldProps) {
  const { label, min, max, step, format } = config;
  const sliderId = useId();
  const numberId = useId();

  const pct = ((value - min) / (max - min)) * 100;

  function handleSlider(e: React.ChangeEvent<HTMLInputElement>) {
    onChange(Number(e.target.value));
  }

  function handleNumber(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = Number(e.target.value);
    if (!Number.isNaN(raw)) onChange(Math.min(max, Math.max(min, raw)));
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <label htmlFor={numberId} className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <span className="text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-400">
          {format(value, currency)}
        </span>
      </div>

      {/* Slider */}
      <div className="relative flex items-center">
        <div
          className="pointer-events-none absolute left-0 h-1 rounded-full bg-gradient-to-r from-teal-500 to-emerald-400"
          style={{ width: `${pct}%` }}
        />
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleSlider}
          aria-label={label}
          className="
            relative w-full appearance-none bg-transparent
            [&::-webkit-slider-runnable-track]:h-1
            [&::-webkit-slider-runnable-track]:rounded-full
            [&::-webkit-slider-runnable-track]:bg-gray-300
            dark:[&::-webkit-slider-runnable-track]:bg-gray-700
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:-mt-1.5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-teal-400
            [&::-webkit-slider-thumb]:ring-2
            [&::-webkit-slider-thumb]:ring-teal-500/40
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:hover:scale-125
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:active:cursor-grabbing
            [&::-moz-range-track]:h-1
            [&::-moz-range-track]:rounded-full
            [&::-moz-range-track]:bg-gray-300
            dark:[&::-moz-range-track]:bg-gray-700
            [&::-moz-range-thumb]:h-4
            [&::-moz-range-thumb]:w-4
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:border-0
            [&::-moz-range-thumb]:bg-teal-400
            focus:outline-none
            focus-visible:[&::-webkit-slider-thumb]:ring-2
            focus-visible:[&::-webkit-slider-thumb]:ring-teal-500
          "
        />
      </div>

      {/* Min / number input / max row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
          {format(min, currency)}
        </span>

        <input
          id={numberId}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleNumber}
          aria-label={`${label} exact value`}
          className="
            w-24 rounded-lg border border-gray-300 bg-gray-50
            px-2 py-1 text-center text-sm text-gray-900 tabular-nums
            focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/40
            dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100
            [appearance:textfield]
            [&::-webkit-inner-spin-button]:appearance-none
            [&::-webkit-outer-spin-button]:appearance-none
          "
        />

        <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
          {format(max, currency)}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// InvestmentForm
// ---------------------------------------------------------------------------

export function InvestmentForm({ values, onChange }: InvestmentFormProps) {
  const { currency } = useCurrency();

  function handleFieldChange(key: keyof InvestmentInputs, value: number) {
    onChange({ ...values, [key]: value });
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-base font-semibold text-gray-900 dark:text-gray-100">
        Investment Parameters
      </h2>

      <div className="flex flex-col gap-7">
        {FIELDS.map((field) => (
          <SliderField
            key={field.key}
            config={field}
            value={values[field.key]}
            currency={currency}
            onChange={(v) => handleFieldChange(field.key, v)}
          />
        ))}
      </div>
    </div>
  );
}
