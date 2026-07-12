import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import TabNavigator from './src/navigation/TabNavigator';
import SplashLoginScreen from './src/screens/SplashLoginScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './src/redux/store';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from './src/services/LocalDbService';
import { loadPersistedSettings } from './src/services/SettingsStorageService';
import { updateSettings } from './src/redux/settingsSlice';
import { loginSuccess } from './src/redux/authSlice';

function AppContent() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state: any) => state.auth.isLoggedIn);

  useEffect(() => {
    initDatabase();
    loadPersistedSettings().then((saved) => {
      if (saved) dispatch(updateSettings(saved));
    });
  }, []);

  return (
    <SafeAreaProvider>
      {isLoggedIn ? (
        <NavigationContainer>
          <TabNavigator />
          <StatusBar style="light" />
        </NavigationContainer>
      ) : (
        <>
          <SplashLoginScreen onLoginSuccess={(username: string) => dispatch(loginSuccess(username))} />
          <StatusBar style="light" />
        </>
      )}
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
