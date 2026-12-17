import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SecurityLevel } from '@/services/schemas';

export type SocketConnectionStatus = 'connected' | 'reconnecting' | 'offline';

export interface AlertItem {
  id: string;
  action: string;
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
  siteId: string | null;
  count: number;
  updatedAtUtc: number;
}

export interface RealtimeState {
  connectionStatus: SocketConnectionStatus;
  alerts: AlertItem[];
  isAlertsDrawerOpen: boolean;
  liveOccupancyBySite: Record<string, LiveOccupancyState>;
}

const MAX_ALERTS = 50;

const initialState: RealtimeState = {
  connectionStatus: 'offline',
  alerts: [],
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
    addAlert(state, action: PayloadAction<AlertItem>) {
      const exists = state.alerts.some((item) => item.id === action.payload.id);
      if (exists) {
        return;
      }
      state.alerts = [action.payload, ...state.alerts].slice(0, MAX_ALERTS);
    },
    setLiveOccupancy(state, action: PayloadAction<LiveOccupancyState>) {
      if (action.payload.siteId) {
        state.liveOccupancyBySite[action.payload.siteId] = action.payload;
      }
    },
    setAlertsDrawerOpen(state, action: PayloadAction<boolean>) {
      state.isAlertsDrawerOpen = action.payload;
      if (action.payload) {
        state.alerts = state.alerts.map((alert) => ({ ...alert, read: true }));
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
  addAlert,
  setLiveOccupancy,
  setAlertsDrawerOpen,
  markAllAlertsRead,
  resetRealtimeState,
} = realtimeSlice.actions;

export default realtimeSlice.reducer;
