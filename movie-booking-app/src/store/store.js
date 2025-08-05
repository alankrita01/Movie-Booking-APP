import { configureStore } from '@reduxjs/toolkit';
import movieReducer from './slices/movieSlice';
import bookingReducer from './slices/bookingSlice';
import authReducer from './slices/authSlice';

export const store = configureStore({
  reducer: {
    movies: movieReducer,
    booking: bookingReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;