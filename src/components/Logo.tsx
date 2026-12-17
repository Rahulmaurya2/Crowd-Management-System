import { useId } from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  collapsed?: boolean;
  className?: string;
}

export function Logo({ collapsed = false, className }: LogoProps) {
  const maskId = useId();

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
        <defs>
          <mask id={maskId}>
            <rect width="32" height="32" fill="#FFFFFF" />
            <circle cx="12.2" cy="16.8" r="2.5" fill="#000000" />
            <path
              d="M12.2 11.4a5.4 5.4 0 0 1 5.4 5.4"
              stroke="#000000"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M12.2 7.6a9.2 9.2 0 0 1 9.2 9.2"
              stroke="#000000"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </mask>
        </defs>
        <path
          d="M16.5 2.5C22.6 2.5 27.2 7.1 27.2 13C27.2 18.8 22.8 22.6 17.6 22.8C14.6 23 13.4 25.4 13.8 29.6C8.5 27.2 5.2 21.2 5.2 14C5.2 7.4 10.1 2.5 16.5 2.5Z"
          fill="#FFFFFF"
          mask={`url(#${maskId})`}
        />
      </svg>
      {!collapsed && (
        <span className="text-[19px] font-semibold tracking-tight text-white">kloudspot</span>
      )}
    </div>
  );
}
