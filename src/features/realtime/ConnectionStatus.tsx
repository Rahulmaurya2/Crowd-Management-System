import { useAppSelector } from '@/app/hooks';
import { cn } from '@/lib/utils';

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

export function ConnectionStatus() {
  const connectionStatus = useAppSelector((state) => state.realtime.connectionStatus);

  return (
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
  );
}
