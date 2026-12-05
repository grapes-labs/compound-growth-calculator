import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { type Scenario } from '../types/scenario';
import { calculateYearlyBreakdown } from '../utils/compoundInterest';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatCurrency';
import { useChartColors } from '../contexts/ThemeContext';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScenarioComparisonChartProps {
  scenarios: Scenario[];
}

type ChartPoint = Record<string, number>;

// ---------------------------------------------------------------------------
// Chart data derivation
// ---------------------------------------------------------------------------

function buildChartData(scenarios: Scenario[]): ChartPoint[] {
  if (scenarios.length === 0) return [];

  const breakdowns = scenarios.map((s) => ({
    id: s.id,
    rows: calculateYearlyBreakdown(
      s.inputs.initialInvestment,
      s.inputs.monthlyContribution,
      s.inputs.annualReturnRate / 100,
      s.inputs.horizonYears,
    ),
  }));

  const maxYears = Math.max(...scenarios.map((s) => s.inputs.horizonYears));

  return Array.from({ length: maxYears }, (_, i) => {
    const point: ChartPoint = { year: i + 1 };
    for (const { id, rows } of breakdowns) {
      if (i < rows.length) point[id] = rows[i].balance;
    }
    return point;
  });
}

// ---------------------------------------------------------------------------
// Custom tooltip
// ---------------------------------------------------------------------------

interface ComparisonTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey?: string | number; value?: number }>;
  label?: string | number;
  scenarios: Scenario[];
  currency: string;
}

function ComparisonTooltip({
  active,
  payload,
  label,
  scenarios,
  currency,
}: ComparisonTooltipProps) {
  if (!active || !payload?.length) return null;

  const year = label as number;

  const valueMap: Record<string, number> = {};
  for (const entry of payload) {
    if (entry.dataKey && entry.value !== undefined) {
      valueMap[entry.dataKey as string] = entry.value;
    }
  }

  return (
    <div className="glass-panel rounded-xl border border-white/5 px-4 py-3 shadow-2xl">
      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wide text-on-surface-variant">
        Year {year}
      </p>
      <div className="flex flex-col gap-1.5">
        {scenarios.map((s) => {
          const value = valueMap[s.id];
          if (value === undefined) return null;
          return (
            <div key={s.id} className="flex items-center justify-between gap-8">
              <span className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}
              </span>
              <span className="tabular-nums text-sm font-medium text-on-surface">
                {formatCurrency(value, currency)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline legend
// ---------------------------------------------------------------------------

function ChartLegend({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <div className="flex flex-wrap gap-4">
      {scenarios.map((s) => (
        <div key={s.id} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-0.5 w-4 rounded-full"
            style={{ backgroundColor: s.color }}
          />
          <span className="text-xs text-on-surface-variant">{s.name}</span>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ScenarioComparisonChart
// ---------------------------------------------------------------------------

export function ScenarioComparisonChart({ scenarios }: ScenarioComparisonChartProps) {
  const chartData = useMemo(() => buildChartData(scenarios), [scenarios]);
  const colors = useChartColors();
  const { currency } = useCurrency();

  return (
    <div className="rounded-xl bg-surface-container-high p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-base font-semibold text-on-surface">
            Balance Over Time
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Portfolio balance for each scenario
          </p>
        </div>
        <ChartLegend scenarios={scenarios} />
      </div>

      <ResponsiveContainer
        width="100%"
        height={400}
        aria-label="Line chart comparing portfolio balance over time for each saved scenario"
      >
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />

          <XAxis
            dataKey="year"
            stroke={colors.axis}
            tick={{ fill: colors.tick, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            tickFormatter={(v: number) => `Yr ${v}`}
            interval="preserveStartEnd"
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
            content={<ComparisonTooltip scenarios={scenarios} currency={currency} />}
            cursor={{ stroke: colors.axis, strokeWidth: 1, strokeDasharray: '4 4' }}
          />

          {scenarios.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: s.color, stroke: '#120a1c', strokeWidth: 2 }}
              connectNulls={false}
              isAnimationActive
              animationDuration={1200}
              animationEasing="ease-out"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
