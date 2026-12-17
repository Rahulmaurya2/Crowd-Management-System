import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { env } from '@/lib/env';
import { logout, type AuthState } from '@/features/auth/authSlice';
import { resetDashboardPreferences } from '@/features/dashboard/dashboardSlice';
import { resetRealtimeState } from '@/features/realtime/realtimeSlice';
import { disconnectSocket } from '@/features/realtime/socket';

interface StateWithAuth {
  auth: AuthState;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const requestUrl = typeof args === 'string' ? args : args.url;

  // On 401 for authenticated endpoints, clear session and reset cached API state.
  // Exclude /api/auth/login so invalid login attempts display an inline form error.
  if (result.error?.status === 401 && !requestUrl.includes('/api/auth/login')) {
    api.dispatch(logout());
    api.dispatch(resetRealtimeState());
    api.dispatch(resetDashboardPreferences());
    disconnectSocket();
    api.dispatch(baseApi.util.resetApiState());
  }

  return result;
};

/**
 * Root RTK Query API slice.
 * All analytics endpoints use POST per backend contract, but are defined as queries
 * so responses participate in RTK Query caching, deduplication, and tag invalidation.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Sites', 'Occupancy', 'Footfall', 'Dwell', 'Demographics', 'Entries'],
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
