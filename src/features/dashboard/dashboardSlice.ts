import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { DateRangePreset } from '@/lib/dateRanges';

export interface DashboardState {
  selectedSiteId: string | null;
  dateRangePreset: DateRangePreset;
}

const initialState: DashboardState = {
  selectedSiteId: null,
  dateRangePreset: 'today',
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setSelectedSiteId(state, action: PayloadAction<string>) {
      state.selectedSiteId = action.payload;
    },
    setDateRangePreset(state, action: PayloadAction<DateRangePreset>) {
      state.dateRangePreset = action.payload;
    },
    resetDashboardPreferences(state) {
      state.selectedSiteId = null;
      state.dateRangePreset = 'today';
    },
  },
});

export const { setSelectedSiteId, setDateRangePreset, resetDashboardPreferences } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
