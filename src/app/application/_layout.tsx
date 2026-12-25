/**
 * Application Management Nested Navigation
 * Modal stack for application details
 * Routes:
 * - /application/[id] - View application details with supported permissions
 */

import { Stack } from 'expo-router';

export default function ApplicationLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
