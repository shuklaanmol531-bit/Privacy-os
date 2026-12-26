/**
 * Onboarding Stack Layout
 * Modal presentation for first-time user experience
 * - Hide tab bar on onboarding screens
 * - Configure header options
 */

import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
