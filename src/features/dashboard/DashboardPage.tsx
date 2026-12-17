import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { ErrorState } from '@/components/ErrorState';
import { DateRangePicker } from '@/features/dashboard/DateRangePicker';
import { DemographicsChart } from '@/features/dashboard/DemographicsChart';
import { setDateRangePreset } from '@/features/dashboard/dashboardSlice';
import { OccupancyChart } from '@/features/dashboard/OccupancyChart';
import {
  computeComparison,
  selectDateRangePreset,
  selectDemographicsSummary,
  selectLiveOccupancyValue,
  selectOccupancyChartSeries,
  selectOccupancyComparison,
  selectSelectedSite,
} from '@/features/dashboard/selectors';
import { SummaryCards } from '@/features/dashboard/SummaryCards';
import { getDateRangeUtc, getPreviousComparisonWindow } from '@/lib/dateRanges';
import {
  useGetDemographicsQuery,
  useGetDwellQuery,
  useGetFootfallQuery,
  useGetOccupancyQuery,
} from '@/services/analyticsApi';
import { normalizeApiError } from '@/services/errorUtils';
import { useGetSitesQuery } from '@/services/sitesApi';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const preset = useAppSelector(selectDateRangePreset);

  const {
    data: sites,
    isLoading: sitesLoading,
    isError: sitesError,
    error: sitesErrorObj,
    refetch: refetchSites,
  } = useGetSitesQuery();

  const selectedSite = useAppSelector((state) => selectSelectedSite(state, sites));
  const siteId = selectedSite?.siteId ?? '';
  const timeZone = selectedSite?.timezone ?? 'UTC';

  const currentWindow = useMemo(() => getDateRangeUtc(preset, timeZone), [preset, timeZone]);
  const previousWindow = useMemo(() => getPreviousComparisonWindow(currentWindow), [currentWindow]);

  const skipAnalytics = !siteId;

  const currentArgs = useMemo(
    () => ({ siteId, fromUtc: currentWindow.fromUtc, toUtc: currentWindow.toUtc }),
    [siteId, currentWindow.fromUtc, currentWindow.toUtc],
  );
  const previousArgs = useMemo(
    () => ({ siteId, fromUtc: previousWindow.fromUtc, toUtc: previousWindow.toUtc }),
    [siteId, previousWindow.fromUtc, previousWindow.toUtc],
  );

  // Parallel analytics queries for current period + previous-day baseline
  const footfallQuery = useGetFootfallQuery(currentArgs, { skip: skipAnalytics });
  const prevFootfallQuery = useGetFootfallQuery(previousArgs, { skip: skipAnalytics });

  const dwellQuery = useGetDwellQuery(currentArgs, { skip: skipAnalytics });
  const prevDwellQuery = useGetDwellQuery(previousArgs, { skip: skipAnalytics });

  const occupancyQuery = useGetOccupancyQuery(currentArgs, { skip: skipAnalytics });
  const prevOccupancyQuery = useGetOccupancyQuery(previousArgs, { skip: skipAnalytics });

  const demographicsQuery = useGetDemographicsQuery(currentArgs, { skip: skipAnalytics });

  const liveOccupancy = useAppSelector((state) =>
    selectLiveOccupancyValue(state, occupancyQuery.data, selectedSite?.siteId),
  );
  const occupancySeries = useMemo(
    () => selectOccupancyChartSeries(occupancyQuery.data, timeZone),
    [occupancyQuery.data, timeZone],
  );
  const occupancyComparison = useMemo(
    () => selectOccupancyComparison(occupancyQuery.data, prevOccupancyQuery.data),
    [occupancyQuery.data, prevOccupancyQuery.data],
  );
  const footfallComparison = useMemo(
    () => computeComparison(footfallQuery.data?.footfall, prevFootfallQuery.data?.footfall),
    [footfallQuery.data?.footfall, prevFootfallQuery.data?.footfall],
  );
  const dwellComparison = useMemo(
    () => computeComparison(dwellQuery.data?.avgDwellMinutes, prevDwellQuery.data?.avgDwellMinutes),
    [dwellQuery.data?.avgDwellMinutes, prevDwellQuery.data?.avgDwellMinutes],
  );
  const demographicsSummary = useMemo(
    () => selectDemographicsSummary(demographicsQuery.data, timeZone),
    [demographicsQuery.data, timeZone],
  );

  if (sitesError) {
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-900">Overview</h1>
        <ErrorState
          title="Unable to load sites"
          message={normalizeApiError(sitesErrorObj)}
          onRetry={refetchSites}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Overview</h1>
          {selectedSite && (
            <p className="text-xs text-slate-500">
              {selectedSite.name} · {selectedSite.timezone}
            </p>
          )}
        </div>
        <DateRangePicker
          value={preset}
          onChange={(nextPreset) => dispatch(setDateRangePreset(nextPreset))}
        />
      </div>

      <section aria-labelledby="occupancy-heading" className="space-y-3">
        <h2 id="occupancy-heading" className="text-sm font-semibold text-slate-800">
          Occupancy
        </h2>

        <SummaryCards
          preset={preset}
          liveOccupancy={liveOccupancy.value}
          isLiveSocket={liveOccupancy.isLiveSocket}
          occupancyComparison={occupancyComparison}
          occupancyLoading={sitesLoading || occupancyQuery.isLoading}
          occupancyError={occupancyQuery.isError}
          occupancyErrorMessage={
            occupancyQuery.error ? normalizeApiError(occupancyQuery.error) : undefined
          }
          onRetryOccupancy={occupancyQuery.refetch}
          footfall={footfallQuery.data?.footfall}
          footfallComparison={footfallComparison}
          footfallLoading={sitesLoading || footfallQuery.isLoading}
          footfallError={footfallQuery.isError}
          footfallErrorMessage={
            footfallQuery.error ? normalizeApiError(footfallQuery.error) : undefined
          }
          onRetryFootfall={footfallQuery.refetch}
          avgDwellMinutes={dwellQuery.data?.avgDwellMinutes}
          dwellComparison={dwellComparison}
          dwellLoading={sitesLoading || dwellQuery.isLoading}
          dwellError={dwellQuery.isError}
          dwellErrorMessage={dwellQuery.error ? normalizeApiError(dwellQuery.error) : undefined}
          onRetryDwell={dwellQuery.refetch}
        />

        <OccupancyChart
          data={occupancySeries}
          isLoading={sitesLoading || occupancyQuery.isLoading}
          isError={occupancyQuery.isError}
          errorMessage={occupancyQuery.error ? normalizeApiError(occupancyQuery.error) : undefined}
          onRetry={occupancyQuery.refetch}
          showLiveMarker={preset === 'today'}
        />
      </section>

      <section aria-labelledby="demographics-heading" className="space-y-3">
        <h2 id="demographics-heading" className="text-sm font-semibold text-slate-800">
          Demographics
        </h2>

        <DemographicsChart
          summary={demographicsSummary}
          isLoading={sitesLoading || demographicsQuery.isLoading}
          isError={demographicsQuery.isError}
          errorMessage={
            demographicsQuery.error ? normalizeApiError(demographicsQuery.error) : undefined
          }
          onRetry={demographicsQuery.refetch}
        />
      </section>
    </div>
  );
}
