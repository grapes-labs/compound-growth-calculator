import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList,
  ResponsiveContainer,
} from 'recharts';
import { NavBar } from '../components/NavBar';
import { Footer } from '../components/Footer';
import { InvestmentForm, type InvestmentInputs } from '../components/InvestmentForm';
import { delayPenalty } from '../utils/compoundInterest';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatCurrency';
import { formatPercent } from '../utils/format';
import { toEur } from '../utils/exchangeRates';
import { useCountUp } from '../hooks/useCountUp';
import { useChartColors } from '../contexts/ThemeContext';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DEFAULT_INPUTS: InvestmentInputs = {
  initialInvestment: 5_000,
  monthlyContribution: 500,
  annualReturnRate: 7,
  horizonYears: 30,
};

const DELAY_SCENARIOS = [
  { delay: 0,  label: 'Start Today',    color: '#2dd4bf' },
  { delay: 2,  label: 'Wait 2 Years',   color: '#fbbf24' },
  { delay: 5,  label: 'Wait 5 Years',   color: '#f97316' },
  { delay: 10, label: 'Wait 10 Years',  color: '#fb7185' },
] as const;

const IMPACT_SCENARIOS = [
  {
    delay: 2,
    borderClass: 'border-amber-400/40 dark:border-amber-900/40',
    bgClass:     'bg-amber-50 dark:bg-amber-950/20',
    textClass:   'text-amber-700 dark:text-amber-400',
  },
  {
    delay: 5,
    borderClass: 'border-orange-400/40 dark:border-orange-900/40',
    bgClass:     'bg-orange-50 dark:bg-orange-950/20',
    textClass:   'text-orange-700 dark:text-orange-400',
  },
  {
    delay: 10,
    borderClass: 'border-rose-400/40 dark:border-rose-900/40',
    bgClass:     'bg-rose-50 dark:bg-rose-950/20',
    textClass:   'text-rose-700 dark:text-rose-400',
  },
] as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChartPoint {
  label: string;
  delay: number;
  balance: number;       // EUR value
  costOfDelay: number;   // EUR value
  percentageLost: number;
  color: string;
}

interface PenaltyResult {
  delay: number;
  balanceIfStartNow: number;
  balanceIfDelayed: number;
  costOfDelay: number;
  percentageLost: number;
}

// ---------------------------------------------------------------------------
// Custom bar tooltip
// ---------------------------------------------------------------------------

interface TooltipContentProps {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
  currency: string;
}

function DelayTooltip({ active, payload, currency }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as ChartPoint;

  return (
    <div className="rounded-xl border border-gray-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/95">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {point.label}
      </p>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-8">
          <span className="text-xs text-gray-500 dark:text-gray-400">Final Balance</span>
          <span className="tabular-nums text-sm font-semibold text-gray-900 dark:text-gray-100">
            {formatCurrency(point.balance, currency)}
          </span>
        </div>
        {point.delay > 0 && (
          <>
            <div className="my-1 border-t border-gray-200 dark:border-gray-800" />
            <div className="flex items-center justify-between gap-8">
              <span className="text-xs text-gray-500 dark:text-gray-400">Lost to delay</span>
              <span className="tabular-nums text-sm font-semibold text-rose-700 dark:text-rose-400">
                −{formatCurrency(point.costOfDelay, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-xs text-gray-500 dark:text-gray-400">% of potential</span>
              <span className="tabular-nums text-sm font-medium text-rose-700 dark:text-rose-400">
                −{formatPercent(point.percentageLost)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Impact card
// ---------------------------------------------------------------------------

interface ImpactCardProps {
  result: PenaltyResult;
  borderClass: string;
  bgClass: string;
  textClass: string;
  currency: string;
}

function ImpactCard({ result, borderClass, bgClass, textClass, currency }: ImpactCardProps) {
  const animatedCost = useCountUp(result.costOfDelay);
  const animatedPct  = useCountUp(result.percentageLost);

  return (
    <div className={`rounded-2xl border ${borderClass} ${bgClass} p-5`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${textClass}`}>
        Wait {result.delay} years
      </p>
      <p className="mt-3 text-2xl font-bold tabular-nums text-gray-900 dark:text-gray-100">
        −{formatCurrency(animatedCost, currency)}
      </p>
      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">less than starting today</p>
      <p className={`mt-3 text-sm font-semibold tabular-nums ${textClass}`}>
        {formatPercent(animatedPct)} of wealth lost
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DelayPenalty page
// ---------------------------------------------------------------------------

export function DelayPenalty() {
  const [inputs, setInputs] = useState<InvestmentInputs>(DEFAULT_INPUTS);
  const colors = useChartColors();
  const { currency } = useCurrency();

  const penalties = useMemo<PenaltyResult[]>(
    () =>
      DELAY_SCENARIOS.map(({ delay }) => ({
        delay,
        ...delayPenalty(
          toEur(inputs.initialInvestment, currency),
          toEur(inputs.monthlyContribution, currency),
          inputs.annualReturnRate / 100,
          inputs.horizonYears,
          delay,
        ),
      })),
    [inputs, currency],
  );

  const chartData: ChartPoint[] = DELAY_SCENARIOS.map(({ delay, label, color }, i) => ({
    label,
    delay,
    color,
    balance:        penalties[i].balanceIfDelayed,
    costOfDelay:    penalties[i].costOfDelay,
    percentageLost: penalties[i].percentageLost,
  }));

  const startTodayBalance = penalties[0].balanceIfStartNow;
  const penalty5yr        = penalties[2];
  const animated5yrCost   = useCountUp(penalty5yr.costOfDelay);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <NavBar />

      <main className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-screen-xl space-y-8">

          {/* Page header */}
          <header>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              The True{' '}
              <span className="bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
                Cost of Waiting
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Every year you delay, compound interest works against you instead of for you.
            </p>
          </header>

          {/* Headline card */}
          <div className="rounded-2xl border border-rose-400/40 bg-rose-50 px-6 py-5 dark:border-rose-900/40 dark:bg-rose-950/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              The cost of waiting
            </p>
            <p className="mt-2 text-3xl font-bold leading-tight text-gray-900 dark:text-gray-100">
              Waiting 5 years costs you{' '}
              <span className="tabular-nums text-rose-700 dark:text-rose-400">
                {formatCurrency(animated5yrCost, currency)}
              </span>
            </p>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              That&apos;s{' '}
              <span className="font-medium text-rose-700 dark:text-rose-400">
                {formatPercent(penalty5yr.percentageLost)}
              </span>{' '}
              of your potential final balance — permanently out of reach.
            </p>
          </div>

          {/* Form + chart */}
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="w-full lg:w-1/3">
              <InvestmentForm values={inputs} onChange={setInputs} />
            </div>

            <div className="w-full lg:w-2/3">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-6">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    Final Balance by Start Date
                  </h2>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    Same contribution and rate — only the start date changes.
                    The dashed line shows your full potential.
                  </p>
                </div>

                <ResponsiveContainer width="100%" height={380} aria-label="Bar chart showing final portfolio balance for each delay scenario">
                  <BarChart
                    data={chartData}
                    margin={{ top: 28, right: 4, left: 8, bottom: 0 }}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />

                    <XAxis
                      dataKey="label"
                      stroke={colors.axis}
                      tick={{ fill: colors.tick, fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: colors.grid }}
                    />

                    <YAxis
                      stroke={colors.axis}
                      tick={{ fill: colors.tick, fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => formatCurrencyCompact(v, currency)}
                      width={72}
                    />

                    <Tooltip
                      content={<DelayTooltip currency={currency} />}
                      cursor={{ fill: '#00000008' }}
                    />

                    <ReferenceLine
                      y={startTodayBalance}
                      stroke="#2dd4bf"
                      strokeDasharray="5 4"
                      strokeOpacity={0.45}
                    />

                    <Bar dataKey="balance" radius={[6, 6, 0, 0]} maxBarSize={96}>
                      {chartData.map((point) => (
                        <Cell key={point.delay} fill={point.color} fillOpacity={0.9} />
                      ))}
                      <LabelList
                        dataKey="balance"
                        position="top"
                        formatter={(v: unknown) => formatCurrencyCompact(v as number, currency)}
                        style={{ fill: colors.tick, fontSize: 11, fontWeight: 500 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Impact cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {IMPACT_SCENARIOS.map((card) => {
              const result = penalties.find((p) => p.delay === card.delay)!;
              return (
                <ImpactCard
                  key={card.delay}
                  result={result}
                  borderClass={card.borderClass}
                  bgClass={card.bgClass}
                  textClass={card.textClass}
                  currency={currency}
                />
              );
            })}
          </div>

          {/* Exchange rate disclaimer */}
          {currency !== 'EUR' && (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400">
              Exchange rates are approximate and for illustrative purposes only.
            </p>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
