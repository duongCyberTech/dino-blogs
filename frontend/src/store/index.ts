import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import blogsReducer from './slices/blogsSlice';
import topicsReducer from './slices/topicsSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    blogs: blogsReducer,
    topics: topicsReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
