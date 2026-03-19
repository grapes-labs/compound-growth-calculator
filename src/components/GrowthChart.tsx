import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { type YearlyBreakdown } from '../utils/compoundInterest';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatCurrency';
import { useChartColors } from '../contexts/ThemeContext';
import { useCurrency } from '../contexts/CurrencyContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GrowthChartProps {
  data: YearlyBreakdown[];
}

// ---------------------------------------------------------------------------
// Custom tooltip
// ---------------------------------------------------------------------------

interface TooltipContentProps {
  active?: boolean;
  payload?: Array<{ payload?: unknown }>;
  currency: string;
}

function CustomTooltip({ active, payload, currency }: TooltipContentProps) {
  if (!active || !payload?.length) return null;

  const row = payload[0].payload as YearlyBreakdown;

  return (
    <div className="rounded-xl border border-gray-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-900/95">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        Year {row.year}
      </p>
      <div className="flex flex-col gap-1.5">
        <TooltipRow
          label="Total Balance"
          value={formatCurrency(row.balance, currency)}
          className="text-gray-900 dark:text-gray-100"
          bold
        />
        <div className="my-1 border-t border-gray-200 dark:border-gray-700" />
        <TooltipRow
          label="Contributed"
          value={formatCurrency(row.totalContributed, currency)}
          swatch="#2dd4bf"
          className="text-teal-700 dark:text-teal-300"
        />
        <TooltipRow
          label="Interest Earned"
          value={formatCurrency(row.totalInterest, currency)}
          swatch="#34d399"
          className="text-emerald-700 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}

interface TooltipRowProps {
  label: string;
  value: string;
  className?: string;
  swatch?: string;
  bold?: boolean;
}

function TooltipRow({ label, value, className = '', swatch, bold }: TooltipRowProps) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
        {swatch && (
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: swatch }}
          />
        )}
        {label}
      </span>
      <span className={`tabular-nums text-sm ${bold ? 'font-semibold' : 'font-medium'} ${className}`}>
        {value}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Legend
// ---------------------------------------------------------------------------

function ChartLegend() {
  return (
    <div className="flex items-center gap-5">
      <LegendItem color="#2dd4bf" label="Contributed" />
      <LegendItem color="#34d399" label="Interest Earned" />
    </div>
  );
}

interface LegendItemProps {
  color: string;
  label: string;
}

function LegendItem({ color, label }: LegendItemProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
      <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// GrowthChart
// ---------------------------------------------------------------------------

export function GrowthChart({ data }: GrowthChartProps) {
  const colors = useChartColors();
  const { currency } = useCurrency();

  if (data.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <p className="text-sm text-gray-400 dark:text-gray-600">No data to display.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Portfolio Growth</h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Contributions vs. interest earned over time
          </p>
        </div>
        <ChartLegend />
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={400} aria-label="Stacked area chart showing portfolio contributions and interest earned over time">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="gradContributed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.5} />
              <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.15} />
            </linearGradient>
            <linearGradient id="gradInterest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34d399" stopOpacity={0.55} />
              <stop offset="95%" stopColor="#34d399" stopOpacity={0.1} />
            </linearGradient>
          </defs>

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
            content={<CustomTooltip currency={currency} />}
            cursor={{ stroke: colors.axis, strokeWidth: 1, strokeDasharray: '4 4' }}
          />

          <Area
            type="monotone"
            dataKey="totalContributed"
            name="Contributed"
            stackId="growth"
            stroke="#2dd4bf"
            strokeWidth={2}
            fill="url(#gradContributed)"
            dot={false}
            activeDot={{ r: 4, fill: '#2dd4bf', stroke: '#0f172a', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={1200}
            animationEasing="ease-out"
          />

          <Area
            type="monotone"
            dataKey="totalInterest"
            name="Interest Earned"
            stackId="growth"
            stroke="#34d399"
            strokeWidth={2}
            fill="url(#gradInterest)"
            dot={false}
            activeDot={{ r: 4, fill: '#34d399', stroke: '#0f172a', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={1400}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
