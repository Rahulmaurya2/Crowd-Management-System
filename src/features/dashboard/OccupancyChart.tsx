import { memo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import type { OccupancyChartPoint } from '@/features/dashboard/selectors';

interface OccupancyChartProps {
  data: OccupancyChartPoint[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
  showLiveMarker: boolean;
}

interface TooltipPayloadEntry {
  value?: number;
  payload?: OccupancyChartPoint;
}

function OccupancyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const value = payload[0]?.value;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-800">{label}</p>
      <p className="mt-1 flex items-center gap-1.5 text-slate-600">
        <span className="h-2 w-2 rounded-full bg-[#4e9f9b]" />
        Occupancy: <span className="font-semibold text-slate-900">{value ?? 0}</span>
      </p>
    </div>
  );
}

function LivePillLabel({ viewBox }: { viewBox?: { x?: number; y?: number } }) {
  const x = viewBox?.x ?? 0;
  const y = (viewBox?.y ?? 0) + 2;
  return (
    <g transform={`translate(${x - 10}, ${y})`}>
      <rect width="20" height="36" rx="3" fill="#b91c1c" />
      <text
        x="10"
        y="18"
        fill="#ffffff"
        fontSize="9"
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
        transform="rotate(-90 10 18)"
        style={{ letterSpacing: '0.06em' }}
      >
        LIVE
      </text>
    </g>
  );
}

export const OccupancyChart = memo(function OccupancyChart({
  data,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  showLiveMarker,
}: OccupancyChartProps) {
  const lastLabel = data.length > 0 ? data[data.length - 1]?.label : undefined;

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Overall Occupancy</h3>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4e9f9b]" aria-hidden="true" />
          <span>Occupancy</span>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : isError ? (
        <ErrorState
          title="Unable to load occupancy timeline"
          message={errorMessage ?? 'Please retry loading occupancy data.'}
          onRetry={onRetry}
          className="h-72"
        />
      ) : data.length === 0 ? (
        <EmptyState
          title="No occupancy buckets for this period"
          description="Try selecting a different site or time range."
          className="h-72"
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 24, left: 8, bottom: 18 }}>
              <defs>
                <linearGradient id="occupancyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4e9f9b" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4e9f9b" stopOpacity={0.02} />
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
              <Tooltip content={<OccupancyTooltip />} />
              <Area
                type="monotone"
                dataKey="avg"
                stroke="#4e9f9b"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#occupancyGradient)"
                isAnimationActive={false}
              />
              {showLiveMarker && lastLabel && (
                <ReferenceLine
                  x={lastLabel}
                  stroke="#b91c1c"
                  strokeDasharray="3 3"
                  strokeWidth={1.5}
                  label={<LivePillLabel />}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
});
