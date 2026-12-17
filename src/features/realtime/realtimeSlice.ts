import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SecurityLevel } from '@/services/schemas';

export type SocketConnectionStatus = 'connected' | 'reconnecting' | 'offline';

export interface AlertItem {
  id: string;
  direction: string;
  personName?: string;
  zoneName: string;
  zoneId?: string;
  siteId?: string;
  siteName?: string;
  severity: SecurityLevel;
  timestampUtc: number;
  read: boolean;
}

export interface LiveOccupancyState {
  siteId: string;
  count: number;
  updatedAtUtc: number;
}

export interface RealtimeState {
  connectionStatus: SocketConnectionStatus;
  alerts: AlertItem[];
  toastAlerts: AlertItem[];
  isAlertsDrawerOpen: boolean;
  liveOccupancyBySite: Record<string, LiveOccupancyState>;
}

const MAX_ALERTS = 50;
const MAX_TOASTS = 3;

const initialState: RealtimeState = {
  connectionStatus: 'offline',
  alerts: [],
  toastAlerts: [],
  isAlertsDrawerOpen: false,
  liveOccupancyBySite: {},
};

const realtimeSlice = createSlice({
  name: 'realtime',
  initialState,
  reducers: {
    setConnectionStatus(state, action: PayloadAction<SocketConnectionStatus>) {
      state.connectionStatus = action.payload;
    },
    addAlertsBatch(state, action: PayloadAction<AlertItem[]>) {
      if (action.payload.length === 0) return;

      const existingIds = new Set(state.alerts.map((a) => a.id));
      const fresh = action.payload.filter((item) => !existingIds.has(item.id));
      if (fresh.length === 0) return;

      state.alerts = [...fresh, ...state.alerts].slice(0, MAX_ALERTS);

      if (!state.isAlertsDrawerOpen) {
        const toastCandidates = fresh.filter(
          (item) => item.severity === 'high' || item.severity === 'medium',
        );
        if (toastCandidates.length > 0) {
          state.toastAlerts = [...toastCandidates, ...state.toastAlerts].slice(0, MAX_TOASTS);
        }
      }
    },
    dismissToastAlert(state, action: PayloadAction<string>) {
      state.toastAlerts = state.toastAlerts.filter((item) => item.id !== action.payload);
    },
    setLiveOccupancyBatch(state, action: PayloadAction<LiveOccupancyState[]>) {
      for (const item of action.payload) {
        state.liveOccupancyBySite[item.siteId] = item;
      }
    },
    setAlertsDrawerOpen(state, action: PayloadAction<boolean>) {
      state.isAlertsDrawerOpen = action.payload;
      if (action.payload) {
        state.alerts = state.alerts.map((alert) => ({ ...alert, read: true }));
        state.toastAlerts = [];
      }
    },
    markAllAlertsRead(state) {
      state.alerts = state.alerts.map((alert) => ({ ...alert, read: true }));
    },
    resetRealtimeState() {
      return initialState;
    },
  },
});

export const {
  setConnectionStatus,
  addAlertsBatch,
  dismissToastAlert,
  setLiveOccupancyBatch,
  setAlertsDrawerOpen,
  markAllAlertsRead,
  resetRealtimeState,
} = realtimeSlice.actions;

export default realtimeSlice.reducer;
