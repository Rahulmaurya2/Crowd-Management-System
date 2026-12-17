import { Home, Maximize2, Menu, Power } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks';
import { Logo } from '@/components/Logo';
import { logout } from '@/features/auth/authSlice';
import { resetDashboardPreferences } from '@/features/dashboard/dashboardSlice';
import { resetRealtimeState } from '@/features/realtime/realtimeSlice';
import { disconnectSocket } from '@/features/realtime/socket';
import { baseApi } from '@/services/baseApi';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: Home },
  { to: '/entries', label: 'Crowd Entries', icon: Maximize2 },
] as const;

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    disconnectSocket();
    dispatch(logout());
    dispatch(resetRealtimeState());
    dispatch(resetDashboardPreferences());
    dispatch(baseApi.util.resetApiState());
    navigate('/login', { replace: true });
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'kloudspot-mesh-bg relative flex h-full shrink-0 flex-col justify-between overflow-hidden text-white transition-all duration-200',
        collapsed ? 'w-[72px]' : 'w-56',
      )}
    >
      {/* Subtle geometric polygonal mesh lines matching Figma */}
      <svg
        aria-hidden="true"
        viewBox="0 0 224 420"
        fill="none"
        className="pointer-events-none absolute bottom-0 left-0 h-[420px] w-full opacity-20"
      >
        <path
          d="M-10 260 L90 210 L180 280 L230 220 M0 340 L110 295 L220 365 M90 210 L110 295 L45 415 M180 280 L110 295 L195 420 M-10 260 L60 320 L0 390"
          stroke="#5EEAD4"
          strokeWidth="0.9"
        />
      </svg>

      <div className="relative z-10 flex flex-col">
        <div
          className={cn(
            'flex h-16 items-center px-4',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          {!collapsed && <Logo />}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="rounded-md p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-2 flex flex-col gap-1 px-2.5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                  collapsed ? 'justify-center px-2' : '',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-white"
                    />
                  )}
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {!collapsed && <span>{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="relative z-10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={cn(
            'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white',
            collapsed ? 'justify-center px-2' : '',
          )}
        >
          <Power className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
