import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card } from '@/components/Card';
import { ErrorState } from '@/components/ErrorState';
import { DateRangePicker } from '@/features/dashboard/DateRangePicker';
import { setDateRangePreset } from '@/features/dashboard/dashboardSlice';
import { selectDateRangePreset, selectSelectedSite } from '@/features/dashboard/selectors';
import { EntriesTable } from '@/features/entries/EntriesTable';
import { Pagination } from '@/features/entries/Pagination';
import { getDateRangeUtc } from '@/lib/dateRanges';
import { useGetEntryExitQuery, usePrefetch } from '@/services/analyticsApi';
import { normalizeApiError } from '@/services/errorUtils';
import { useGetSitesQuery } from '@/services/sitesApi';

export function EntriesPage() {
  const dispatch = useAppDispatch();
  const preset = useAppSelector(selectDateRangePreset);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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

  // Reset to page 1 when site or date filter changes
  useEffect(() => {
    setPageNumber(1);
  }, [siteId, preset]);

  const windowRange = useMemo(() => getDateRangeUtc(preset, timeZone), [preset, timeZone]);

  const queryArgs = useMemo(
    () => ({
      siteId,
      fromUtc: windowRange.fromUtc,
      toUtc: windowRange.toUtc,
      pageNumber,
      pageSize,
    }),
    [siteId, windowRange.fromUtc, windowRange.toUtc, pageNumber, pageSize],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useGetEntryExitQuery(queryArgs, {
    skip: !siteId,
  });

  const prefetchEntryExit = usePrefetch('getEntryExit');

  useEffect(() => {
    if (!siteId || !data) return;
    if (pageNumber < data.totalPages) {
      prefetchEntryExit({
        ...queryArgs,
        pageNumber: pageNumber + 1,
      });
    }
  }, [siteId, data, pageNumber, queryArgs, prefetchEntryExit]);

  if (sitesError) {
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-900">Crowd Entries</h1>
        <ErrorState
          title="Unable to load sites"
          message={normalizeApiError(sitesErrorObj)}
          onRetry={refetchSites}
        />
      </div>
    );
  }

  const records = data?.records ?? [];
  const totalPages = data?.totalPages ?? 1;
  const totalRecords = data?.totalRecords ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Crowd Entries</h1>
            {selectedSite && (
              <p className="text-xs text-slate-500">
                {selectedSite.name} · {selectedSite.timezone}
              </p>
            )}
          </div>
          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Updating...
            </span>
          )}
        </div>

        <DateRangePicker
          value={preset}
          onChange={(nextPreset) => dispatch(setDateRangePreset(nextPreset))}
        />
      </div>

      <Card className="overflow-hidden">
        <EntriesTable
          records={records}
          timeZone={timeZone}
          isLoading={sitesLoading || isLoading}
          isFetching={isFetching}
          isError={isError}
          errorMessage={error ? normalizeApiError(error) : undefined}
          onRetry={refetch}
        />

        {data && totalRecords > 0 && (
          <Pagination
            pageNumber={pageNumber}
            totalPages={totalPages}
            pageSize={pageSize}
            totalRecords={totalRecords}
            isFetching={isFetching}
            onPageChange={(nextPage) => setPageNumber(nextPage)}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPageNumber(1);
            }}
          />
        )}
      </Card>
    </div>
  );
}
