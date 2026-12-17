import { cn } from '@/lib/utils';

interface LogoProps {
  collapsed?: boolean;
  className?: string;
}

export function Logo({ collapsed = false, className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 3C10.477 3 6 7.477 6 13c0 6.72 7.98 14.37 9.35 15.63a.95.95 0 0 0 1.3 0C18.02 27.37 26 19.72 26 13c0-5.523-4.477-10-10-10Z"
          fill="#FFFFFF"
        />
        <circle cx="16" cy="13" r="2.2" fill="#0D4A47" />
        <path
          d="M11.6 13a4.4 4.4 0 0 1 4.4-4.4M20.4 13a4.4 4.4 0 0 0-4.4-4.4"
          stroke="#0D4A47"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {!collapsed && (
        <span className="text-[19px] font-semibold tracking-tight text-white">kloudspot</span>
      )}
    </div>
  );
}
