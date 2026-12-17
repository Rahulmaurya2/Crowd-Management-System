import { useEffect, useRef, useState } from 'react';
import { Bell, MapPin, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Badge } from '@/components/Badge';
import { EmptyState } from '@/components/EmptyState';
import { selectSelectedSite } from '@/features/dashboard/selectors';
import { setAlertsDrawerOpen, type AlertItem } from '@/features/realtime/realtimeSlice';
import { formatAlertTimestamp } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { useGetSitesQuery } from '@/services/sitesApi';

function formatAlertHeadline(alert: AlertItem): string {
  const dir = alert.direction.toLowerCase();
  const verb = dir.includes('exit')
    ? 'Exited'
    : dir.includes('entry') || dir.includes('enter')
      ? 'Entered'
      : alert.direction;
  if (alert.personName) {
    return `${alert.personName} ${verb}`;
  }
  return `Visitor ${verb}`;
}

export function AlertsDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.realtime.isAlertsDrawerOpen);
  const alerts = useAppSelector((state) => state.realtime.alerts);
  const { data: sites } = useGetSitesQuery();
  const selectedSite = useAppSelector((state) => selectSelectedSite(state, sites));
  const [filterBySelectedSite, setFilterBySelectedSite] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(setAlertsDrawerOpen(false));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, dispatch]);

  if (!isOpen) {
    return null;
  }

  const visibleAlerts =
    filterBySelectedSite && selectedSite
      ? alerts.filter((a) => a.siteId === selectedSite.siteId)
      : alerts;

  const siteTimeZoneMap = new Map(sites?.map((s) => [s.siteId, s.timezone]) ?? []);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={() => dispatch(setAlertsDrawerOpen(false))}
        className="fixed inset-0 bg-slate-950/40 transition-opacity"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Live Alerts"
        className="relative z-10 flex h-full w-full max-w-[360px] flex-col rounded-l-xl bg-white shadow-drawer"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">Alerts</h2>
            {visibleAlerts.length > 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {visibleAlerts.length}
              </span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => dispatch(setAlertsDrawerOpen(false))}
            aria-label="Close alerts drawer"
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {selectedSite && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-2 text-xs">
            <span className="text-slate-500">Scope:</span>
            <div className="inline-flex shrink-0 rounded-md border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setFilterBySelectedSite(false)}
                className={cn(
                  'whitespace-nowrap rounded px-2 py-0.5 font-medium transition-colors',
                  !filterBySelectedSite ? 'bg-brand-500 text-white' : 'text-slate-600',
                )}
              >
                All Sites
              </button>
              <button
                type="button"
                onClick={() => setFilterBySelectedSite(true)}
                title={selectedSite.name}
                className={cn(
                  'max-w-[170px] truncate rounded px-2 py-0.5 font-medium transition-colors',
                  filterBySelectedSite ? 'bg-brand-500 text-white' : 'text-slate-600',
                )}
              >
                {selectedSite.name}
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {visibleAlerts.length === 0 ? (
            <EmptyState
              title="No live alerts yet"
              description="Incoming zone entry and exit alerts will appear here in real time."
              icon={<Bell className="h-7 w-7" aria-hidden="true" />}
              className="mt-6"
            />
          ) : (
            visibleAlerts.map((alert, idx) => {
              const tz = (alert.siteId && siteTimeZoneMap.get(alert.siteId)) || 'UTC';
              const isHighlighted = idx === 0;
              return (
                <article
                  key={alert.id}
                  className={cn(
                    'rounded-lg border p-3.5 transition-colors',
                    isHighlighted
                      ? 'border-brand-300 bg-brand-50/80'
                      : 'border-slate-200 bg-white hover:border-slate-300',
                  )}
                >
                  <p className="text-[11px] font-medium text-slate-500">
                    {formatAlertTimestamp(alert.timestampUtc, tz)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {formatAlertHeadline(alert)}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <span className="truncate">{alert.zoneName}</span>
                    </span>
                    <Badge variant={alert.severity}>
                      {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                    </Badge>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
