import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  decodeJwtUser,
  loginApi,
  refreshApi,
  registerApi,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
} from '../../api/auth.api';
import { ApiError } from '../../api/client';

const SESSION_HINT_KEY = 'dino_has_session';

export function hasSessionHint(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSessionHint(active: boolean): void {
  try {
    if (active) {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

export interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  fieldErrors: string[];
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isAuthenticated: false,
  status: 'idle',
  error: null,
  fieldErrors: [],
};

interface RejectPayload {
  message: string;
  details?: string[];
  status?: number;
}

export const loginThunk = createAsyncThunk<
  { accessToken: string; user: AuthUser | null },
  LoginPayload,
  { rejectValue: RejectPayload }
>('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { accessToken } = await loginApi(payload);
    return { accessToken, user: decodeJwtUser(accessToken) };
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({ message: err.message, details: err.details });
    }
    return rejectWithValue({ message: 'Sign in failed. Please try again.' });
  }
});

export const registerThunk = createAsyncThunk<
  { accessToken: string; user: AuthUser | null },
  RegisterPayload,
  { rejectValue: RejectPayload }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { accessToken } = await registerApi(payload);
    const decoded = decodeJwtUser(accessToken);
    return {
      accessToken,
      user: decoded ? { ...decoded, username: payload.username } : null,
    };
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({ message: err.message, details: err.details });
    }
    return rejectWithValue({ message: 'Registration failed. Please try again.' });
  }
});

export const refreshSessionThunk = createAsyncThunk<
  { accessToken: string; user: AuthUser | null },
  void,
  { rejectValue: RejectPayload }
>('auth/refresh', async (_, { rejectWithValue }) => {
  try {
    const { accessToken } = await refreshApi();
    return { accessToken, user: decodeJwtUser(accessToken) };
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({ message: err.message, status: err.status });
    }
    return rejectWithValue({ message: 'Session expired.' });
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
      state.fieldErrors = [];
      if (state.status === 'failed') {
        state.status = 'idle';
      }
    },
    logoutLocal(state) {
      setSessionHint(false);
      state.accessToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
      state.fieldErrors = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.fieldErrors = [];
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        setSessionHint(true);
        state.status = 'succeeded';
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
        state.fieldErrors = [];
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'Sign in failed.';
        state.fieldErrors = action.payload?.details ?? [];
      })
      // Register
      .addCase(registerThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.fieldErrors = [];
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        setSessionHint(true);
        state.status = 'succeeded';
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.error = null;
        state.fieldErrors = [];
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'Registration failed.';
        state.fieldErrors = action.payload?.details ?? [];
      })
      // Refresh
      .addCase(refreshSessionThunk.fulfilled, (state, action) => {
        setSessionHint(true);
        state.accessToken = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(refreshSessionThunk.rejected, (state, action) => {
        if (action.payload?.status === 401 || action.payload?.status === 403) {
          setSessionHint(false);
        }
        state.accessToken = null;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, logoutLocal } = authSlice.actions;
export default authSlice.reducer;
