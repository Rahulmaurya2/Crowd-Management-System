import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/Skeleton';
import { capitalize, formatDwellTable, formatTime12h } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { EntryExitRecord } from '@/services/schemas';

interface EntriesTableProps {
  records: EntryExitRecord[];
  timeZone: string;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry: () => void;
}

function getPersonInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'V';
}

export function EntriesTable({
  records,
  timeZone,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
}: EntriesTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading entries">
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 8 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (isError && records.length === 0) {
    return (
      <div className="p-5">
        <ErrorState
          title="Unable to load crowd entries"
          message={errorMessage ?? 'Please retry fetching visitor records.'}
          onRetry={onRetry}
        />
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-6">
        <EmptyState
          title="No visitor entries found"
          description="There are no recorded entry/exit sessions for the selected site and period."
        />
      </div>
    );
  }

  return (
    <div className="relative overflow-x-auto" aria-busy={isFetching}>
      {isError && (
        <div className="border-b border-red-100 bg-red-50 px-5 py-2 text-xs text-red-700">
          {errorMessage ?? 'Refresh failed.'}{' '}
          <button type="button" onClick={onRetry} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-[#eaecef] text-xs font-semibold text-slate-700">
            <th scope="col" className="px-5 py-3.5">
              Name
            </th>
            <th scope="col" className="px-5 py-3.5">
              Sex
            </th>
            <th scope="col" className="px-5 py-3.5">
              Entry
            </th>
            <th scope="col" className="px-5 py-3.5">
              Exit
            </th>
            <th scope="col" className="px-5 py-3.5">
              Dwell Time
            </th>
          </tr>
        </thead>
        <tbody
          className={cn(
            'divide-y divide-slate-200/80 transition-opacity duration-150',
            isFetching ? 'opacity-60' : 'opacity-100',
          )}
        >
          {records.map((record) => {
            const isStillInside = record.exitUtc === null;
            return (
              <tr
                key={`${record.personId}-${record.entryUtc}`}
                className="bg-white transition-colors hover:bg-slate-50/80"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-700"
                    >
                      {getPersonInitials(record.personName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-800">{record.personName}</p>
                      <p className="truncate text-[11px] text-slate-400">{record.zoneName}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-600">{capitalize(record.gender)}</td>
                <td className="px-5 py-3 text-slate-700">
                  {formatTime12h(record.entryUtc, timeZone)}
                </td>
                <td className="px-5 py-3">
                  {isStillInside ? (
                    <Badge variant="teal">Still inside</Badge>
                  ) : (
                    <span className="text-slate-700">
                      {formatTime12h(record.exitUtc, timeZone)}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 font-medium text-slate-700">
                  {isStillInside ? '—' : formatDwellTable(record.dwellMinutes)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
