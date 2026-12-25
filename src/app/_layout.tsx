/**
 * Root Layout Configuration
 * Sets up Expo Router with proper screen navigation
 * - Handles Stack navigator
 * - Configures deep linking
 * - Sets global screen options
 */

import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, useRootNavigationState } from 'expo-router';
import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { usePolicyStore } from '@/store/policyStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appReady, setAppReady] = useState(false);
  const initializeStore = usePolicyStore((state) => state.initializeStore);
  const shouldShowOnboarding = usePolicyStore((state) => state.shouldShowOnboarding);
  const hasHydrated = usePolicyStore((state) => state._hasHydrated);
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Wait for store to hydrate from storage
        if (!hasHydrated) {
          return;
        }

        // Initialize the store (load sample data, etc.)
        await initializeStore();
        
        // Hide splash screen after initialization
        await SplashScreen.hideAsync();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        setAppReady(true);
      }
    };

    initializeApp();
  }, [initializeStore, hasHydrated]);

  if (!appReady || !rootNavigationState?.key) {
    return <AnimatedSplashOverlay />;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
        initialRouteName={shouldShowOnboarding ? 'onboarding' : '(tabs)'}
      >
        {/* Tab-based screens */}
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        {/* Onboarding screen */}
        <Stack.Screen
          name="onboarding"
          options={{
            headerShown: false,
          }}
        />

        {/* Nested screens - policy management */}
        <Stack.Screen
          name="policy"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="policy/create"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="policy/[id]"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="policy/[id]/edit"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />

        {/* Nested screens - application details */}
        <Stack.Screen
          name="application"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="application/[id]"
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
