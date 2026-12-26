/**
 * Root Layout Configuration
 * Sets up Expo Router with proper screen navigation
 * - Handles Stack navigator
 * - Configures deep linking
 * - Sets global screen options
 */

import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { databaseService } from '@/services/database/db';
import { usePolicyStore } from '@/store/policyStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appReady, setAppReady] = useState(false);
  const loadPolicies = usePolicyStore((state) => state.loadPolicies);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize database
        await databaseService.initDatabase();

        // Load policies from database
        await loadPolicies();
        
        // Hide splash screen after initialization
        await SplashScreen.hideAsync();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        setAppReady(true);
      }
    };

    initializeApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!appReady) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        {/* Tab-based screens */}
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        {/* App Detail */}
        <Stack.Screen
          name="app-detail/[id]"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />

        {/* Policy Builder */}
        <Stack.Screen
          name="policy-builder/index"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
