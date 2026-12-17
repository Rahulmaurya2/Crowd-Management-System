import { useEffect } from 'react';
import { Bell, ChevronDown, MapPin } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { setSelectedSiteId } from '@/features/dashboard/dashboardSlice';
import { setAlertsDrawerOpen } from '@/features/realtime/realtimeSlice';
import { useGetSitesQuery } from '@/services/sitesApi';
import { cn } from '@/lib/utils';

function getInitials(name?: string, email?: string): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const statusDotClass = {
  connected: 'bg-emerald-500',
  reconnecting: 'bg-amber-500 animate-pulse',
  offline: 'bg-slate-400',
} as const;

const statusLabel = {
  connected: 'Live',
  reconnecting: 'Reconnecting',
  offline: 'Offline',
} as const;

export function Navbar() {
  const dispatch = useAppDispatch();
  const selectedSiteId = useAppSelector((state) => state.dashboard.selectedSiteId);
  const user = useAppSelector((state) => state.auth.user);
  const connectionStatus = useAppSelector((state) => state.realtime.connectionStatus);
  const unreadAlerts = useAppSelector(
    (state) => state.realtime.alerts.filter((alert) => !alert.read).length,
  );

  const { data: sites, isLoading: isSitesLoading } = useGetSitesQuery();

  useEffect(() => {
    if (sites && sites.length > 0 && !selectedSiteId) {
      const firstSite = sites[0];
      if (firstSite) {
        dispatch(setSelectedSiteId(firstSite.siteId));
      }
    }
  }, [sites, selectedSiteId, dispatch]);

  const initials = getInitials(user?.name, user?.email);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-slate-800">Crowd Solutions</span>
        <span aria-hidden="true" className="h-5 w-px bg-slate-200" />

        <div className="relative flex items-center">
          <MapPin
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500"
            aria-hidden="true"
          />
          <select
            aria-label="Select site"
            value={selectedSiteId ?? ''}
            onChange={(e) => dispatch(setSelectedSiteId(e.target.value))}
            disabled={isSitesLoading || !sites?.length}
            className="h-9 cursor-pointer appearance-none rounded-md border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSitesLoading && <option value="">Loading sites...</option>}
            {!isSitesLoading && !sites?.length && <option value="">No sites available</option>}
            {sites?.map((site) => (
              <option key={site.siteId} value={site.siteId}>
                {site.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 h-4 w-4 text-slate-500"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div
          role="status"
          aria-live="polite"
          title={`Real-time stream: ${statusLabel[connectionStatus]}`}
          className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
        >
          <span
            aria-hidden="true"
            className={cn('h-2 w-2 rounded-full', statusDotClass[connectionStatus])}
          />
          <span>{statusLabel[connectionStatus]}</span>
        </div>

        <button
          type="button"
          onClick={() => dispatch(setAlertsDrawerOpen(true))}
          aria-label={
            unreadAlerts > 0 ? `Open alerts drawer (${unreadAlerts} unread)` : 'Open alerts drawer'
          }
          className="relative rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {unreadAlerts > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
            />
          )}
        </button>

        <div
          title={user?.name || user?.email || 'Authenticated User'}
          aria-label={`Signed in as ${user?.name || user?.email || 'user'}`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold text-white select-none"
        >
          {initials}
        </div>
      </div>
    </header>
  );
}
