/**
 * App Store (Zustand)
 * Manages app scan results and app list UI state
 */

import { create } from "zustand";
import { InstalledApp } from "@/types";
import { appScanningService } from "@/services/appScanning";

interface AppState {
  // Scanned apps list (in-memory cache)
  apps: InstalledApp[];

  // UI state
  isScanning: boolean;
  scanProgress: number; // 0–100
  scanError: string | null;
  selectedApp: InstalledApp | null;

  // Filter/sort state
  sortBy: "name" | "permissions_count" | "last_scanned";
  filterCategory: string | null;
  searchQuery: string;

  // Actions
  startScan(): Promise<void>;
  selectApp(id: string): void;
  clearScan(): void;
  setSortBy(sortBy: "name" | "permissions_count" | "last_scanned"): void;
  setFilter(category: string | null): void;
  setSearchQuery(query: string): void;
  getFilteredAndSortedApps(): InstalledApp[];
}

export const useAppStore = create<AppState>((set, get) => ({
  apps: [],
  isScanning: false,
  scanProgress: 0,
  scanError: null,
  selectedApp: null,
  sortBy: "name",
  filterCategory: null,
  searchQuery: "",

  startScan: async () => {
    set({
      isScanning: true,
      scanProgress: 0,
      scanError: null,
      apps: [],
    });

    try {
      const apps = await appScanningService.scanWithProgress((progress) => {
        set({ scanProgress: progress.percentage });
      });

      set({
        apps: apps.map((app) => ({
          ...app,
          category: appScanningService.categorizeApp(app),
        })),
        isScanning: false,
        scanProgress: 100,
      });
    } catch (error) {
      set({
        isScanning: false,
        scanError: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  selectApp: (id: string) => {
    const { apps } = get();
    const app = apps.find((a) => a.id === id);
    set({ selectedApp: app || null });
  },

  clearScan: () => {
    set({
      apps: [],
      isScanning: false,
      scanProgress: 0,
      scanError: null,
      selectedApp: null,
    });
  },

  setSortBy: (sortBy) => {
    set({ sortBy });
  },

  setFilter: (category) => {
    set({ filterCategory: category });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  getFilteredAndSortedApps: () => {
    const { apps, sortBy, filterCategory, searchQuery } = get();

    let filtered = apps;

    // Apply category filter
    if (filterCategory) {
      filtered = filtered.filter((app) => app.category === filterCategory);
    }

    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.appName.toLowerCase().includes(query) ||
          app.packageId.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    const sorted = [...filtered];
    if (sortBy === "name") {
      sorted.sort((a, b) => a.appName.localeCompare(b.appName));
    } else if (sortBy === "permissions_count") {
      sorted.sort((a, b) => (b.permissions?.length ?? 0) - (a.permissions?.length ?? 0));
    } else if (sortBy === "last_scanned") {
      sorted.sort((a, b) => b.lastSeen - a.lastSeen);
    }

    return sorted;
  },
}));
