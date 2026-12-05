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
import { useCountUp } from '../hooks/useCountUp';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Assumptions } from '../components/Assumptions';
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
  { delay: 0,  label: 'Start now',     short: 'Now',     color: '#c4a1ff' },
  { delay: 2,  label: 'Wait 2 years',  short: '+2 yrs',  color: '#fbbf24' },
  { delay: 5,  label: 'Wait 5 years',  short: '+5 yrs',  color: '#f97316' },
  { delay: 10, label: 'Wait 10 years', short: '+10 yrs', color: '#fb7185' },
] as const;

/** Horizon must exceed the longest delay, otherwise "wait 10 years" is meaningless. */
const MIN_HORIZON = 11;

const IMPACT_SCENARIOS = [
  {
    delay: 2,
    borderClass: 'border-amber-400/30',
    bgClass:     'bg-amber-500/5',
    textClass:   'text-amber-400',
  },
  {
    delay: 5,
    borderClass: 'border-orange-400/30',
    bgClass:     'bg-orange-500/5',
    textClass:   'text-orange-400',
  },
  {
    delay: 10,
    borderClass: 'border-rose-400/30',
    bgClass:     'bg-rose-500/5',
    textClass:   'text-rose-400',
  },
] as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChartPoint {
  label: string;
  short: string;
  delay: number;
  balance: number;
  costOfDelay: number;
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
    <div className="glass-panel rounded-xl border border-white/5 px-4 py-3 shadow-2xl">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-on-surface-variant">
        {point.label}
      </p>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-8">
          <span className="text-xs text-on-surface-variant">Final Balance</span>
          <span className="tabular-nums text-sm font-semibold text-on-surface">
            {formatCurrency(point.balance, currency)}
          </span>
        </div>
        {point.delay > 0 && (
          <>
            <div className="my-1 border-t border-white/10" />
            <div className="flex items-center justify-between gap-8">
              <span className="text-xs text-on-surface-variant">Lost to delay</span>
              <span className="tabular-nums text-sm font-semibold text-error">
                −{formatCurrency(point.costOfDelay, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-8">
              <span className="text-xs text-on-surface-variant">% of potential</span>
              <span className="tabular-nums text-sm font-medium text-error">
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
    <div className={`rounded-xl border ${borderClass} ${bgClass} p-5`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${textClass}`}>
        Wait {result.delay} years
      </p>
      <p className="mt-3 font-headline text-2xl font-bold tabular-nums text-on-surface">
        −{formatCurrency(animatedCost, currency)}
      </p>
      <p className="mt-0.5 text-xs text-on-surface-variant">less than starting today</p>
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

  useDocumentTitle('Cost of Waiting to Invest — Compound Growth');

  const penalties = useMemo<PenaltyResult[]>(
    () =>
      DELAY_SCENARIOS.map(({ delay }) => ({
        delay,
        ...delayPenalty(
          inputs.initialInvestment,
          inputs.monthlyContribution,
          inputs.annualReturnRate / 100,
          inputs.horizonYears,
          delay,
        ),
      })),
    [inputs],
  );

  const chartData: ChartPoint[] = DELAY_SCENARIOS.map(({ delay, label, short, color }, i) => ({
    label,
    short,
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
    <div className="min-h-screen bg-background text-on-surface">
      <NavBar />

      <main id="main-content" tabIndex={-1} className="px-4 py-10 sm:px-6 lg:px-8 outline-none">
        <div className="mx-auto max-w-screen-xl space-y-8">

          {/* Page header */}
          <header>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface">
              The True{' '}
              <span className="text-error">Cost of Waiting</span>
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              Every year you delay, compound interest works against you instead of for you.
            </p>
          </header>

          {/* Headline card */}
          <div className="rounded-xl border border-error/30 bg-error/5 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-error">
              The cost of waiting
            </p>
            <p className="mt-2 font-headline text-3xl font-bold leading-tight text-on-surface">
              Waiting 5 years costs you{' '}
              <span className="tabular-nums text-error">
                {formatCurrency(animated5yrCost, currency)}
              </span>
            </p>
            <p className="mt-1.5 text-sm text-on-surface-variant">
              That&apos;s{' '}
              <span className="font-medium text-error">
                {formatPercent(penalty5yr.percentageLost)}
              </span>{' '}
              of your potential final balance — permanently out of reach.
            </p>
          </div>

          {/* Form + chart */}
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="w-full lg:w-1/3">
              <InvestmentForm values={inputs} onChange={setInputs} horizonMin={MIN_HORIZON} />
            </div>

            <div className="w-full lg:w-2/3">
              <div className="rounded-xl bg-surface-container-high p-6">
                <div className="mb-6">
                  <h2 className="font-headline text-base font-semibold text-on-surface">
                    Final Balance by Start Date
                  </h2>
                  <p className="mt-0.5 text-sm text-on-surface-variant">
                    Same contribution and rate — only the start date changes.
                    The dashed line shows your full potential.
                  </p>
                </div>

                <ResponsiveContainer
                  width="100%"
                  height={380}
                  aria-label="Bar chart showing final portfolio balance for each delay scenario"
                >
                  <BarChart
                    data={chartData}
                    margin={{ top: 28, right: 4, left: 8, bottom: 0 }}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />

                    <XAxis
                      dataKey="short"
                      interval={0}
                      stroke={colors.axis}
                      tick={{ fill: colors.tick, fontSize: 11 }}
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
                      cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    />

                    <ReferenceLine
                      y={startTodayBalance}
                      stroke="#c4a1ff"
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

          <Assumptions showExchangeNote={currency !== 'EUR'} />

        </div>
      </main>
      <Footer />
    </div>
  );
}
