import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, requiredMark = false, error, rightAdornment, className, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="relative">
      <div
        className={cn(
          'relative rounded-md border bg-white transition-colors focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500',
          error
            ? 'border-red-500 focus-within:border-red-500 focus-within:ring-red-500'
            : 'border-slate-200',
        )}
      >
        <label
          htmlFor={inputId}
          className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-slate-500"
        >
          {label}
          {requiredMark && <span className="ml-0.5 text-slate-400">*</span>}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'w-full rounded-md bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none',
            rightAdornment ? 'pr-10' : '',
            className,
          )}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-2.5 flex items-center">{rightAdornment}</div>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});
