import { memo } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '@/components/Card';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import type { ComparisonIndicator } from '@/features/dashboard/selectors';
import { formatCount, formatDwellCard } from '@/lib/formatters';
import type { DateRangePreset } from '@/lib/dateRanges';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  comparison: ComparisonIndicator | null;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  liveBadge?: boolean;
}

function MetricCard({
  title,
  value,
  comparison,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  liveBadge = false,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <div className="p-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-3 h-8 w-24" />
        <Skeleton className="mt-3 h-4 w-36" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-4">
        <ErrorState
          title={`${title} unavailable`}
          message={errorMessage ?? 'Could not load metric.'}
          onRetry={onRetry}
          className="py-3"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{title}</span>
        {liveBadge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        )}
      </div>

      <p className="mt-2.5 text-[28px] font-bold leading-tight tracking-tight text-slate-900">
        {value}
      </p>

      <div className="mt-2.5 flex flex-col gap-0.5 text-xs">
        {comparison ? (
          <>
            <span
              className={cn(
                'inline-flex items-center gap-1 font-medium',
                comparison.direction === 'up' && 'text-emerald-600',
                comparison.direction === 'down' && 'text-red-500',
                comparison.direction === 'flat' && 'text-slate-500',
              )}
            >
              {comparison.direction === 'up' && (
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              )}
              {comparison.direction === 'down' && (
                <TrendingDown className="h-4 w-4" aria-hidden="true" />
              )}
              {comparison.direction === 'flat' && <Minus className="h-4 w-4" aria-hidden="true" />}
            </span>
            <span className="text-slate-500">{comparison.label}</span>
          </>
        ) : (
          <span className="text-slate-400">Comparison unavailable</span>
        )}
      </div>
    </div>
  );
}

interface SummaryCardsProps {
  preset: DateRangePreset;
  liveOccupancy: number | null;
  isLiveSocket: boolean;
  occupancyComparison: ComparisonIndicator | null;
  occupancyLoading: boolean;
  occupancyError: boolean;
  occupancyErrorMessage?: string;
  onRetryOccupancy: () => void;

  footfall: number | null | undefined;
  footfallComparison: ComparisonIndicator | null;
  footfallLoading: boolean;
  footfallError: boolean;
  footfallErrorMessage?: string;
  onRetryFootfall: () => void;

  avgDwellMinutes: number | null | undefined;
  dwellComparison: ComparisonIndicator | null;
  dwellLoading: boolean;
  dwellError: boolean;
  dwellErrorMessage?: string;
  onRetryDwell: () => void;
}

const footfallTitles: Record<DateRangePreset, string> = {
  today: "Today's Footfall",
  yesterday: "Yesterday's Footfall",
  last7days: '7-Day Footfall',
};

export const SummaryCards = memo(function SummaryCards({
  preset,
  liveOccupancy,
  isLiveSocket,
  occupancyComparison,
  occupancyLoading,
  occupancyError,
  occupancyErrorMessage,
  onRetryOccupancy,
  footfall,
  footfallComparison,
  footfallLoading,
  footfallError,
  footfallErrorMessage,
  onRetryFootfall,
  avgDwellMinutes,
  dwellComparison,
  dwellLoading,
  dwellError,
  dwellErrorMessage,
  onRetryDwell,
}: SummaryCardsProps) {
  return (
    <Card className="grid grid-cols-1 divide-y divide-slate-200/80 md:grid-cols-3 md:divide-x md:divide-y-0">
      <MetricCard
        title="Live Occupancy"
        value={liveOccupancy !== null ? formatCount(liveOccupancy) : '—'}
        comparison={occupancyComparison}
        isLoading={occupancyLoading}
        isError={occupancyError}
        errorMessage={occupancyErrorMessage}
        onRetry={onRetryOccupancy}
        liveBadge={isLiveSocket}
      />

      <MetricCard
        title={footfallTitles[preset]}
        value={footfall !== null && footfall !== undefined ? formatCount(footfall) : '—'}
        comparison={footfallComparison}
        isLoading={footfallLoading}
        isError={footfallError}
        errorMessage={footfallErrorMessage}
        onRetry={onRetryFootfall}
      />

      <MetricCard
        title="Avg Dwell Time"
        value={formatDwellCard(avgDwellMinutes)}
        comparison={dwellComparison}
        isLoading={dwellLoading}
        isError={dwellError}
        errorMessage={dwellErrorMessage}
        onRetry={onRetryDwell}
      />
    </Card>
  );
});
