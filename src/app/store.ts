import { configureStore, type Action } from '@reduxjs/toolkit';
import authReducer from '@/features/auth/authSlice';
import dashboardReducer from '@/features/dashboard/dashboardSlice';
import realtimeReducer from '@/features/realtime/realtimeSlice';
import { baseApi } from '@/services/baseApi';

function sanitizeAction<A extends Action>(action: A): A {
  const record = action as unknown as Record<string, unknown>;
  if (
    record.type === 'auth/setCredentials' &&
    typeof record.payload === 'object' &&
    record.payload !== null
  ) {
    return {
      ...record,
      payload: { token: '[REDACTED]' },
    } as unknown as A;
  }

  if (
    typeof record.type === 'string' &&
    record.type.startsWith('api/executeMutation') &&
    typeof record.meta === 'object' &&
    record.meta !== null
  ) {
    const meta = record.meta as Record<string, unknown>;
    const arg = meta.arg as Record<string, unknown> | undefined;
    if (arg?.endpointName === 'login') {
      return {
        ...record,
        meta: {
          ...meta,
          arg: { ...arg, originalArgs: { email: '[REDACTED]', password: '[REDACTED]' } },
        },
        payload: record.payload ? { token: '[REDACTED]' } : record.payload,
      } as unknown as A;
    }
  }
  return action;
}

function sanitizeState<S>(state: S): S {
  if (typeof state !== 'object' || state === null) {
    return state;
  }
  const root = state as Record<string, unknown>;
  if (typeof root.auth === 'object' && root.auth !== null) {
    const auth = root.auth as Record<string, unknown>;
    return {
      ...root,
      auth: {
        ...auth,
        token: auth.token ? '[REDACTED]' : null,
      },
    } as S;
  }
  return state;
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    realtime: realtimeReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  devTools: import.meta.env.DEV
    ? {
        actionSanitizer: sanitizeAction,
        stateSanitizer: sanitizeState,
      }
    : false,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
