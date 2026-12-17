import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { AlertsDrawer } from '@/features/realtime/AlertsDrawer';
import { AlertToasts } from '@/features/realtime/AlertToasts';
import { useSocketLifecycle } from '@/features/realtime/useSocketLifecycle';

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  useSocketLifecycle();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-slate-900 focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main id="main-content" className="flex-1 overflow-y-auto px-6 py-5">
          <div className="mx-auto w-full max-w-[1680px]">
            <Outlet />
          </div>
        </main>
      </div>
      <AlertsDrawer />
      <AlertToasts />
    </div>
  );
}
