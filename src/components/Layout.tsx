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
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-6 py-5">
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
