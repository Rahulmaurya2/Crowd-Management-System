import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '@/services/schemas';
import {
  clearSessionToken,
  decodeJwtUser,
  loadSessionToken,
  saveSessionToken,
} from '@/features/auth/tokenStorage';

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

function getInitialAuthState(): AuthState {
  const token = loadSessionToken();
  if (!token) {
    return {
      token: null,
      user: null,
      isAuthenticated: false,
    };
  }
  const user = decodeJwtUser(token);
  return {
    token,
    user,
    isAuthenticated: true,
  };
}

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialAuthState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string }>) {
      const { token } = action.payload;
      saveSessionToken(token);
      state.token = token;
      state.user = decodeJwtUser(token);
      state.isAuthenticated = true;
    },
    logout(state) {
      clearSessionToken();
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
