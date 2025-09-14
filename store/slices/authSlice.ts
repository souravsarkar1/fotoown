import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  joinDate: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  lastLoginDate: string | null;
  preferences: {
    theme: 'light' | 'dark';
    preferredView ?: 'grid' | 'list';
  };
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
  isLoading: false,
  error: null,
  lastLoginDate: null,
  preferences: {
    theme: 'light',
  },    
};

export interface LoginPayload {
  user: User;
  token: string;
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<LoginPayload>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      state.lastLoginDate = new Date().toISOString();
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = action.payload;
    },
    login: (state, action: PayloadAction<LoginPayload>) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.error = null;
      state.isLoading = false;
      state.lastLoginDate = new Date().toISOString();
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
      state.error = null;
      state.isLoading = false;
      state.lastLoginDate = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setPreferences : (state, action: PayloadAction<{ theme: 'light' | 'dark', preferredView ?: 'grid' | 'list' }>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    }
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  login,
  logout,
  updateUser,
  clearError,
  setLoading,
  setPreferences
} = authSlice.actions;

export default authSlice.reducer;