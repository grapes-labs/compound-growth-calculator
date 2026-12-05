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
// Custom tooltip — glass-panel style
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
    <div className="glass-panel rounded-xl border border-white/5 px-4 py-3 shadow-2xl">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-on-surface-variant">
        Year {row.year}
      </p>
      <div className="flex flex-col gap-1.5">
        <TooltipRow
          label="Total Balance"
          value={formatCurrency(row.balance, currency)}
          className="text-on-surface"
          bold
        />
        <div className="my-1 border-t border-white/10" />
        <TooltipRow
          label="Contributed"
          value={formatCurrency(row.totalContributed, currency)}
          swatch="#c4a1ff"
          className="text-primary"
        />
        <TooltipRow
          label="Interest Earned"
          value={formatCurrency(row.totalInterest, currency)}
          swatch="#ffc46b"
          className="text-secondary"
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
      <span className="flex items-center gap-1.5 text-xs text-on-surface-variant">
        {swatch && (
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: swatch }}
          />
        )}
        {label}
      </span>
      <span
        className={`tabular-nums text-sm ${bold ? 'font-semibold' : 'font-medium'} ${className}`}
      >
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
      <LegendItem color="#c4a1ff" label="Contributions" />
      <LegendItem color="#ffc46b" label="Compound Interest" />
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
      <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-xs font-bold text-on-surface-variant">{label}</span>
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
      <div className="flex h-[400px] items-center justify-center rounded-xl bg-surface-container-high">
        <p className="text-sm text-on-surface-variant">No data to display.</p>
      </div>
    );
  }

  const finalBalance = data[data.length - 1].balance;

  return (
    <div className="overflow-hidden rounded-xl bg-surface-container-high">
      {/* Header */}
      <div className="px-6 pt-6 pb-0">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-headline text-sm font-bold text-primary">
              <span className="material-symbols-outlined text-base leading-none">auto_graph</span>
              EXPONENTIAL PROJECTION
            </h2>
            <p className="mt-1 font-headline text-3xl font-extrabold tracking-tighter text-on-surface tabular-nums">
              {formatCurrency(finalBalance, currency)}
            </p>
          </div>
          <ChartLegend />
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer
        width="100%"
        height={360}
        aria-label="Stacked area chart showing portfolio contributions and interest earned over time"
      >
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="gradContributed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#c4a1ff" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#c4a1ff" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="gradInterest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ffc46b" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#ffc46b" stopOpacity={0.05} />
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
            stroke="#c4a1ff"
            strokeWidth={2}
            fill="url(#gradContributed)"
            dot={false}
            activeDot={{ r: 4, fill: '#c4a1ff', stroke: '#120a1c', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={1200}
            animationEasing="ease-out"
          />

          <Area
            type="monotone"
            dataKey="totalInterest"
            name="Interest Earned"
            stackId="growth"
            stroke="#ffc46b"
            strokeWidth={2}
            fill="url(#gradInterest)"
            dot={false}
            activeDot={{ r: 4, fill: '#ffc46b', stroke: '#120a1c', strokeWidth: 2 }}
            isAnimationActive
            animationDuration={1400}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
