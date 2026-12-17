import { useEffect } from 'react';
import { MapPin, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Badge } from '@/components/Badge';
import { dismissToastAlert, setAlertsDrawerOpen } from '@/features/realtime/realtimeSlice';
import { cn } from '@/lib/utils';

const TOAST_TTL_MS = 4500;

export function AlertToasts() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((state) => state.realtime.toastAlerts);

  useEffect(() => {
    if (toasts.length === 0) return;
    const latest = toasts[toasts.length - 1];
    if (!latest) return;

    const timer = setTimeout(() => {
      dispatch(dismissToastAlert(latest.id));
    }, TOAST_TTL_MS);

    return () => clearTimeout(timer);
  }, [toasts, dispatch]);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Live alert notifications"
      className="pointer-events-none fixed bottom-5 right-5 z-40 flex w-80 flex-col gap-2"
    >
      {toasts.map((toast) => {
        const dir = toast.direction.toLowerCase();
        const verb = dir.includes('exit') ? 'Exited' : 'Entered';
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start justify-between gap-3 rounded-lg border bg-white p-3 shadow-lg',
              toast.severity === 'high' ? 'border-red-200' : 'border-amber-200',
            )}
          >
            <button
              type="button"
              onClick={() => dispatch(setAlertsDrawerOpen(true))}
              className="min-w-0 flex-1 text-left"
            >
              <div className="flex items-center gap-2">
                <Badge variant={toast.severity}>
                  {toast.severity.charAt(0).toUpperCase() + toast.severity.slice(1)}
                </Badge>
                <span className="truncate text-xs font-semibold text-slate-900">
                  {toast.personName ? `${toast.personName} ${verb}` : `Visitor ${verb}`}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-slate-500">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{toast.zoneName}</span>
              </p>
            </button>

            <button
              type="button"
              onClick={() => dispatch(dismissToastAlert(toast.id))}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
