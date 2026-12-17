import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RedirectIfAuth } from '@/app/RedirectIfAuth';
import { RequireAuth } from '@/app/RequireAuth';
import { Layout } from '@/components/Layout';
import { PageLoader } from '@/components/PageLoader';

const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const EntriesPage = lazy(() =>
  import('@/features/entries/EntriesPage').then((m) => ({ default: m.EntriesPage })),
);

export const router = createBrowserRouter([
  {
    element: <RedirectIfAuth />,
    children: [
      {
        path: '/login',
        element: (
          <Suspense fallback={<PageLoader />}>
            <LoginPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            path: '/dashboard',
            element: (
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            ),
          },
          {
            path: '/entries',
            element: (
              <Suspense fallback={<PageLoader />}>
                <EntriesPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
