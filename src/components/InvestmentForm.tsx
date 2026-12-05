import { useId, useState } from 'react';
import { formatInputValue } from '../utils/formatCurrency';
import { formatPercent } from '../utils/format';
import { fromEur, niceRound, toEur } from '../utils/exchangeRates';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Investment inputs. Monetary fields are always stored in EUR so the amount
 * keeps its real-world meaning when the user switches display currency.
 */
export interface InvestmentInputs {
  initialInvestment: number;   // EUR, 0 – 50 000 (scaled per currency in the UI)
  monthlyContribution: number; // EUR, 0 – 5 000 (scaled per currency in the UI)
  annualReturnRate: number;    // 1 – 15  (stored as percentage, e.g. 7 = 7%)
  horizonYears: number;        // 1 – 40
}

interface FieldConfig {
  key: keyof InvestmentInputs;
  label: string;
  hint: string;
  /** Limits in EUR for monetary fields, raw units otherwise. */
  min: number;
  max: number;
  step: number;
  money: boolean;
  format: (v: number, currency: string) => string;
}

interface InvestmentFormProps {
  values: InvestmentInputs;
  onChange: (updated: InvestmentInputs) => void;
  /** Override the minimum time horizon (e.g. the delay page needs > 10 years). */
  horizonMin?: number;
}

// ---------------------------------------------------------------------------
// Field config
// ---------------------------------------------------------------------------

const FIELDS: FieldConfig[] = [
  {
    key: 'initialInvestment',
    label: 'Initial Investment',
    hint: 'Lump sum you invest on day one',
    min: 0,
    max: 50_000,
    step: 500,
    money: true,
    format: (v, currency) => formatInputValue(v, currency),
  },
  {
    key: 'monthlyContribution',
    label: 'Monthly Contribution',
    hint: 'Amount you add every month',
    min: 0,
    max: 5_000,
    step: 50,
    money: true,
    format: (v, currency) => formatInputValue(v, currency),
  },
  {
    key: 'annualReturnRate',
    label: 'Annual Return Rate',
    hint: 'Average yearly return before fees and inflation',
    min: 1,
    max: 15,
    step: 0.5,
    money: false,
    format: (v) => formatPercent(v),
  },
  {
    key: 'horizonYears',
    label: 'Time Horizon',
    hint: 'How long you stay invested',
    min: 1,
    max: 40,
    step: 1,
    money: false,
    format: (v) => `${v} yr${v === 1 ? '' : 's'}`,
  },
];

/** Limits expressed in the display currency for monetary fields. */
function displayLimits(config: FieldConfig, currency: string) {
  if (!config.money) return { min: config.min, max: config.max, step: config.step };
  return {
    min: niceRound(fromEur(config.min, currency)),
    max: niceRound(fromEur(config.max, currency)),
    step: niceRound(fromEur(config.step, currency)),
  };
}

// ---------------------------------------------------------------------------
// SliderField sub-component
// ---------------------------------------------------------------------------

interface SliderFieldProps {
  config: FieldConfig;
  /** Value in display units (display currency for money fields). */
  value: number;
  min: number;
  max: number;
  step: number;
  currency: string;
  onChange: (value: number) => void;
}

function SliderField({ config, value, min, max, step, currency, onChange }: SliderFieldProps) {
  const { label, hint, format } = config;
  const numberId = useId();
  const hintId = useId();

  // Draft text lets the user clear the box and retype; the value is clamped
  // only when they leave the field or press Enter.
  const [draft, setDraft] = useState<string | null>(null);

  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  function commit() {
    const text = draft;
    setDraft(null);
    if (text === null) return;
    const raw = Number(text.replace(',', '.'));
    if (text.trim() === '' || Number.isNaN(raw)) return;
    const next = Math.min(max, Math.max(min, raw));
    if (next !== value) onChange(next);
  }

  function handleDraft(e: React.ChangeEvent<HTMLInputElement>) {
    setDraft(e.target.value);
    // Live-update the result when the typed value is already in range.
    const raw = Number(e.target.value);
    if (e.target.value.trim() !== '' && !Number.isNaN(raw) && raw >= min && raw <= max) {
      onChange(raw);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={numberId}
          className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
        >
          {label}
        </label>
        <span className="font-headline text-sm font-bold tabular-nums text-primary" aria-hidden="true">
          {format(value, currency)}
        </span>
      </div>
      <p id={hintId} className="-mt-1.5 text-xs text-on-surface-variant/80">
        {hint}
      </p>

      {/* Slider: custom track + fill drawn behind a transparent native range input */}
      <div className="relative flex h-6 items-center">
        <div className="pointer-events-none absolute inset-x-0 h-1.5 rounded-full bg-surface-container-highest" />
        <div
          className="pointer-events-none absolute left-0 h-1.5 rounded-full bg-gradient-to-r from-primary to-secondary"
          style={{ width: `calc(${pct / 100} * (100% - 20px) + 10px)` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          aria-valuetext={format(value, currency)}
          aria-describedby={hintId}
          className="
            relative h-6 w-full cursor-pointer appearance-none bg-transparent
            focus:outline-none
            [&::-webkit-slider-runnable-track]:h-1.5
            [&::-webkit-slider-runnable-track]:bg-transparent
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:-mt-[7px]
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-primary
            [&::-webkit-slider-thumb]:ring-2
            [&::-webkit-slider-thumb]:ring-primary/40
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:active:cursor-grabbing
            focus-visible:[&::-webkit-slider-thumb]:ring-4
            focus-visible:[&::-webkit-slider-thumb]:ring-primary/70
            [&::-moz-range-track]:h-1.5
            [&::-moz-range-track]:bg-transparent
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:border-0
            [&::-moz-range-thumb]:bg-primary
            focus-visible:[&::-moz-range-thumb]:ring-4
            focus-visible:[&::-moz-range-thumb]:ring-primary/70
          "
        />
      </div>

      {/* Min / number input / max row */}
      <div className="flex items-center justify-between gap-2">
        <span className="tabular-nums text-xs text-on-surface-variant/80" aria-hidden="true">
          {format(min, currency)}
        </span>

        <input
          id={numberId}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={draft ?? String(value)}
          onChange={handleDraft}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
          aria-label={`${label} exact value`}
          aria-describedby={hintId}
          className="
            w-28 rounded-lg border border-outline-variant/40 bg-surface-container-lowest
            px-2 py-1.5 text-center text-sm text-on-surface tabular-nums
            focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40
            [appearance:textfield]
            [&::-webkit-inner-spin-button]:appearance-none
            [&::-webkit-outer-spin-button]:appearance-none
          "
        />

        <span className="tabular-nums text-xs text-on-surface-variant/80" aria-hidden="true">
          {format(max, currency)}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// InvestmentForm
// ---------------------------------------------------------------------------

export function InvestmentForm({ values, onChange, horizonMin }: InvestmentFormProps) {
  const { currency } = useCurrency();

  function handleFieldChange(field: FieldConfig, displayValue: number) {
    const stored = field.money ? toEur(displayValue, currency) : displayValue;
    onChange({ ...values, [field.key]: stored });
  }

  return (
    <div className="rounded-xl bg-surface-container p-4 sm:p-8">
      <h2 className="mb-6 text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
        Investment Parameters
      </h2>

      <div className="flex flex-col gap-7">
        {FIELDS.map((field) => {
          const limits = displayLimits(field, currency);
          if (field.key === 'horizonYears' && horizonMin !== undefined) limits.min = horizonMin;
          const display = field.money
            ? Math.round(fromEur(values[field.key], currency))
            : values[field.key];
          return (
            <SliderField
              key={field.key}
              config={field}
              value={display}
              min={limits.min}
              max={limits.max}
              step={limits.step}
              currency={currency}
              onChange={(v) => handleFieldChange(field, v)}
            />
          );
        })}
      </div>
    </div>
  );
}
