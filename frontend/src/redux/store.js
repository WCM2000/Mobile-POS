import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import settingsReducer from './settingsSlice';
import authReducer from './authSlice';
import { savePersistedSettings } from '../services/SettingsStorageService';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    settings: settingsReducer,
    auth: authReducer,
  },
});

let previousSettings = store.getState().settings;
store.subscribe(() => {
  const currentSettings = store.getState().settings;
  if (currentSettings !== previousSettings) {
    previousSettings = currentSettings;
    savePersistedSettings(currentSettings);
  }
});
