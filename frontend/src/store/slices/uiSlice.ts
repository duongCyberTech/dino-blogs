import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark';
export type ToastType = 'info' | 'success' | 'error';

export interface ToastState {
  id: number;
  message: string;
  type: ToastType;
}

export interface UiState {
  theme: ThemeMode;
  toast: ToastState | null;
}

const THEME_STORAGE_KEY = 'dino-blogs-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const initialState: UiState = {
  theme: getInitialTheme(),
  toast: null,
};

let toastSeq = 0;

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(THEME_STORAGE_KEY, action.payload);
        document.documentElement.setAttribute('data-theme', action.payload);
      }
    },
    toggleTheme(state) {
      const next: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
      state.theme = next;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
        document.documentElement.setAttribute('data-theme', next);
      }
    },
    showToast(state, action: PayloadAction<{ message: string; type?: ToastType }>) {
      toastSeq += 1;
      state.toast = {
        id: toastSeq,
        message: action.payload.message,
        type: action.payload.type ?? 'info',
      };
    },
    hideToast(state) {
      state.toast = null;
    },
  },
});

export const { setTheme, toggleTheme, showToast, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
