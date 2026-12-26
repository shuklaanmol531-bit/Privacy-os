/**
 * Deep Linking Configuration
 * Handles URL routing and deep link navigation
 */

import * as Linking from 'expo-linking';

const prefix = Linking.createURL('/');

export const linking = {
  prefixes: [prefix, 'privacyos://', 'https://privacyos.app'],
  
  config: {
    screens: {
      // Onboarding flow
      onboarding: 'onboarding',
      'onboarding/index': 'onboarding',
      
      // Main tabs
      '(tabs)': {
        screens: {
          index: 'home',
          assistant: 'assistant',
          applications: 'apps',
          policies: 'policies',
          settings: 'settings',
        },
      },
      
      // Policy management
      'policy/create': 'policy/create',
      'policy/[id]': 'policy/:id',
      'policy/[id]/edit': 'policy/:id/edit',
      
      // Application details
      'application/[id]': 'app/:id',
      
      // Catch-all (404)
      '*': '*',
    },
  },
};
