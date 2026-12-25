/**
 * Policy Management Nested Navigation
 * Modal stack for policy CRUD operations
 * Routes:
 * - /policy/create - Create new policy
 * - /policy/[id] - View policy details
 * - /policy/[id]/edit - Edit existing policy
 */

import { Stack } from 'expo-router';

export default function PolicyLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
      }}
    >
      <Stack.Screen
        name="create"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="[id]"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="[id]/edit"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
