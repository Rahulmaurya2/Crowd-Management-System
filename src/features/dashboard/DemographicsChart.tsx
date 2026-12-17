import { memo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import type { DemographicsSummary } from '@/features/dashboard/selectors';

interface DemographicsChartProps {
  summary: DemographicsSummary;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
}

function PersonSilhouette({ color }: { color: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={color}
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="5.5" r="3" />
      <path d="M12 10c-3.3 0-5 2-5 4.8V18h2v4h6v-4h2v-3.2c0-2.8-1.7-4.8-5-4.8Z" />
    </svg>
  );
}

interface AreaTooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

function DemographicsAreaTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: AreaTooltipEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-800">{label}</p>
      <div className="mt-1 space-y-1">
        {payload.map((entry) => (
          <p key={entry.name} className="flex items-center justify-between gap-4 text-slate-600">
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? '#4e9f9b' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900">{entry.value ?? 0}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

interface PieTooltipEntry {
  name?: string;
  payload?: { percentage?: number; color?: string };
}

function DemographicsPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: PieTooltipEntry[];
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const item = payload[0];
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-md">
      <span className="font-semibold text-slate-900">
        {item?.name}: {item?.payload?.percentage ?? 0}%
      </span>
    </div>
  );
}

export const DemographicsChart = memo(function DemographicsChart({
  summary,
  isLoading,
  isError,
  errorMessage,
  onRetry,
}: DemographicsChartProps) {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Donut Summary Card */}
      <Card className="flex flex-col p-5 xl:col-span-4">
        <h3 className="text-sm font-semibold text-slate-800">Chart of Demographics</h3>

        {isLoading ? (
          <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-4">
            <Skeleton className="h-44 w-44 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : isError ? (
          <ErrorState
            title="Demographics unavailable"
            message={errorMessage ?? 'Could not load breakdown.'}
            onRetry={onRetry}
            className="mt-4 flex-1"
          />
        ) : summary.pieData.length === 0 ? (
          <EmptyState
            title="No demographic breakdown"
            description="No visitor counts recorded in this period."
            className="mt-4 flex-1"
          />
        ) : (
          <div className="mt-3 flex flex-1 flex-col items-center justify-between">
            <div className="relative h-52 w-full max-w-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={80}
                    paddingAngle={4}
                    cornerRadius={6}
                    startAngle={90}
                    endAngle={-270}
                    isAnimationActive={false}
                  >
                    {summary.pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip content={<DemographicsPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-medium text-slate-500">Total Crowd</span>
                <span className="text-lg font-bold text-slate-900">100%</span>
              </div>
            </div>

            <div className="w-full space-y-2.5 pt-2">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <PersonSilhouette color="#5ba4a0" />
                <span className="font-semibold text-slate-900">{summary.malePct}%</span>
                <span>Males</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <PersonSilhouette color="#a8d5d2" />
                <span className="font-semibold text-slate-900">{summary.femalePct}%</span>
                <span>Females</span>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Dual-Series Demographics Analysis Card */}
      <Card className="p-5 xl:col-span-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Demographics Analysis</h3>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4e9f9b]" aria-hidden="true" />
              Male
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#99d5cf]" aria-hidden="true" />
              Female
            </span>
          </div>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : isError ? (
          <ErrorState
            title="Unable to load demographics trend"
            message={errorMessage ?? 'Please retry loading demographics data.'}
            onRetry={onRetry}
            className="h-64"
          />
        ) : summary.series.length === 0 ? (
          <EmptyState
            title="No demographic time-series data"
            description="Try selecting a different site or time range."
            className="h-64"
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.series} margin={{ top: 10, right: 20, left: 8, bottom: 18 }}>
                <defs>
                  <linearGradient id="maleGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4e9f9b" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4e9f9b" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="femaleGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#99d5cf" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#99d5cf" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                  label={{
                    value: 'Time',
                    position: 'insideBottom',
                    offset: -10,
                    style: { fontSize: 11, fill: '#475569', fontWeight: 500 },
                  }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                  label={{
                    value: 'Count',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 6,
                    style: { fontSize: 11, fill: '#475569', fontWeight: 500 },
                  }}
                />
                <Tooltip content={<DemographicsAreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="male"
                  name="Male"
                  stroke="#4e9f9b"
                  strokeWidth={2}
                  fill="url(#maleGradient)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="female"
                  name="Female"
                  stroke="#99d5cf"
                  strokeWidth={2}
                  fill="url(#femaleGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
});
