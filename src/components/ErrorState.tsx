import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/Button';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Failed to load data',
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-red-100 bg-red-50/40 p-6 text-center',
        className,
      )}
    >
      <AlertCircle className="mb-2 h-8 w-8 text-red-500" aria-hidden="true" />
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-slate-600">{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          className="mt-4"
        >
          Retry
        </Button>
      )}
    </div>
  );
}
