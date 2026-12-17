import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'high' | 'medium' | 'low' | 'neutral' | 'teal';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const badgeStyles: Record<BadgeVariant, string> = {
  high: 'bg-red-600 text-white',
  medium: 'bg-amber-500 text-white',
  low: 'bg-emerald-500 text-white',
  neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
  teal: 'bg-brand-50 text-brand-700 border border-brand-200',
};

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold leading-4',
        badgeStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
