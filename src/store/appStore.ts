/**
 * App Store
 * State management for app scanning and app list
 * Uses Zustand for clean, simple state management
 */

import { create } from "zustand";
import { InstalledApp } from "@/types/app";
import { appScanningService } from "@/services/appScanning";

/**
 * Sort options for app list
 */
export type AppSortOption = "name" | "risk" | "installed" | "permissions";

/**
 * Filter options for app list
 */
export interface AppFilters {
  searchQuery: string;
  dangerousOnly: boolean;
  systemAppsHidden: boolean;
  categoryFilter?: string;
}

/**
 * App Store State
 */
interface AppStoreState {
  // Data
  apps: InstalledApp[];
  selectedApp: InstalledApp | null;

  // UI State
  isScanning: boolean;
  scanProgress: number;
  scanError: string | null;

  // Filters and sorting
  filters: AppFilters;
  sortBy: AppSortOption;

  // Actions
  startScan: (onProgress?: (progress: number) => void) => Promise<void>;
  cancelScan: () => void;
  selectApp: (app: InstalledApp) => void;
  deselectApp: () => void;
  updateFilters: (filters: Partial<AppFilters>) => void;
  setSortBy: (sortBy: AppSortOption) => void;
  getFilteredApps: () => InstalledApp[];
  getSortedApps: (apps: InstalledApp[]) => InstalledApp[];
  clearApps: () => void;
}

/**
 * Create app store
 */
export const useAppStore = create<AppStoreState>((set, get) => ({
  // Initial state
  apps: [],
  selectedApp: null,
  isScanning: false,
  scanProgress: 0,
  scanError: null,
  filters: {
    searchQuery: "",
    dangerousOnly: false,
    systemAppsHidden: true,
  },
  sortBy: "name",

  // Actions
  startScan: async (onProgress?: (progress: number) => void) => {
    set({ isScanning: true, scanError: null, scanProgress: 0 });

    try {
      const scannedApps = await appScanningService.scanInstalledApps((progress) => {
        set({ scanProgress: progress });
        onProgress?.(progress);
      });

      set({
        apps: scannedApps,
        isScanning: false,
        scanProgress: 100,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown scanning error";
      set({
        isScanning: false,
        scanError: errorMessage,
        scanProgress: 0,
      });
      throw error;
    }
  },

  cancelScan: () => {
    set({ isScanning: false, scanProgress: 0 });
  },

  selectApp: (app: InstalledApp) => {
    set({ selectedApp: app });
  },

  deselectApp: () => {
    set({ selectedApp: null });
  },

  updateFilters: (newFilters: Partial<AppFilters>) => {
    set((state) => ({
      filters: {
        ...state.filters,
        ...newFilters,
      },
    }));
  },

  setSortBy: (sortBy: AppSortOption) => {
    set({ sortBy });
  },

  getFilteredApps: () => {
    const { apps, filters } = get();
    let filtered = [...apps];

    // Apply search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.appName.toLowerCase().includes(query) ||
          app.packageId.toLowerCase().includes(query)
      );
    }

    // Apply system app filter
    if (filters.systemAppsHidden) {
      filtered = filtered.filter((app) => !app.isSystemApp);
    }

    // Apply dangerous permissions filter
    if (filters.dangerousOnly) {
      filtered = filtered.filter((app) => {
        const dangerousPerms = appScanningService.getDangerousPermissions(
          app.permissions || []
        );
        return dangerousPerms.length > 0;
      });
    }

    // Apply category filter
    if (filters.categoryFilter) {
      filtered = filtered.filter(
        (app) =>
          appScanningService.categorizeApp(app) === filters.categoryFilter
      );
    }

    // Sort the filtered list
    return get().getSortedApps(filtered);
  },

  getSortedApps: (apps: InstalledApp[]) => {
    const { sortBy } = get();
    const sorted = [...apps];

    switch (sortBy) {
      case "name":
        sorted.sort((a, b) => a.appName.localeCompare(b.appName));
        break;

      case "risk":
        sorted.sort((a, b) => {
          const dangerousA = appScanningService.getDangerousPermissions(
            a.permissions || []
          ).length;
          const dangerousB = appScanningService.getDangerousPermissions(
            b.permissions || []
          ).length;
          return dangerousB - dangerousA; // Higher risk first
        });
        break;

      case "installed":
        sorted.sort((a, b) => (b.firstSeen || 0) - (a.firstSeen || 0));
        break;

      case "permissions":
        sorted.sort(
          (a, b) => (b.permissions?.length || 0) - (a.permissions?.length || 0)
        );
        break;
    }

    return sorted;
  },

  clearApps: () => {
    set({
      apps: [],
      selectedApp: null,
      scanProgress: 0,
      scanError: null,
    });
  },
}));

/**
 * Hook to get filtered and sorted apps
 */
export const useFilteredApps = () => {
  const apps = useAppStore((state) => state.apps);
  const filters = useAppStore((state) => state.filters);
  const sortBy = useAppStore((state) => state.sortBy);
  const getFilteredApps = useAppStore((state) => state.getFilteredApps);

  return getFilteredApps();
};
