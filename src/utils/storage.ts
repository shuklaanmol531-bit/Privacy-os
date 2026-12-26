import { Platform } from 'react-native';

// Use localStorage on web, AsyncStorage on native
let storageImpl: any;

if (Platform.OS === 'web') {
  storageImpl = {
    getItem: (name: string) => {
      try {
        const item = localStorage.getItem(name);
        if (item === null) {
          return null;
        }
        const parsed = JSON.parse(item);
        return reviveDates(parsed);
      } catch (error) {
        console.error(`Failed to retrieve item from storage: ${name}`, error);
        return null;
      }
    },

    setItem: (name: string, value: any) => {
      try {
        const serialized = JSON.stringify(value);
        localStorage.setItem(name, serialized);
      } catch (error) {
        console.error(`Failed to save item to storage: ${name}`, error);
      }
    },

    removeItem: (name: string) => {
      try {
        localStorage.removeItem(name);
      } catch (error) {
        console.error(`Failed to remove item from storage: ${name}`, error);
      }
    },
  };
} else {
  // Native implementation with AsyncStorage
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  
  storageImpl = {
    getItem: async (name: string): Promise<any | null> => {
      try {
        const item = await AsyncStorage.getItem(name);
        if (item === null) {
          return null;
        }
        const parsed = JSON.parse(item);
        return reviveDates(parsed);
      } catch (error) {
        console.error(`Failed to retrieve item from storage: ${name}`, error);
        return null;
      }
    },

    setItem: async (name: string, value: any): Promise<void> => {
      try {
        const serialized = JSON.stringify(value);
        await AsyncStorage.setItem(name, serialized);
      } catch (error) {
        console.error(`Failed to save item to storage: ${name}`, error);
      }
    },

    removeItem: async (name: string): Promise<void> => {
      try {
        await AsyncStorage.removeItem(name);
      } catch (error) {
        console.error(`Failed to remove item from storage: ${name}`, error);
      }
    },
  };
}

export const asyncStorageImpl = storageImpl;

/**
 * Recursively revive Date objects from ISO strings
 * This handles nested objects and arrays
 */
function reviveDates(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => reviveDates(item));
  }

  if (obj instanceof Date) {
    return obj;
  }

  const revived: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];
      // Check if it's a date ISO string
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        revived[key] = new Date(value);
      } else {
        revived[key] = reviveDates(value);
      }
    }
  }

  return revived;
}
