/**
 * Activity Store
 * State management for activity logs
 * Uses Zustand for clean state management
 */

import { create } from "zustand";
import { ActivityLog } from "@/types/activity";
import { activityLogService } from "@/services/activityLogService";

/**
 * Activity Filter Options
 */
export interface ActivityFilters {
  appId?: string;
  permissionId?: string;
  actionTaken?: string;
  startTime?: number;
  endTime?: number;
}

/**
 * Activity Store State
 */
interface ActivityStoreState {
  // Data
  activityLogs: ActivityLog[];
  selectedLog: ActivityLog | null;

  // UI State
  isLoading: boolean;
  error: string | null;

  // Filters
  filters: ActivityFilters;
  limit: number;
  offset: number;

  // Actions
  loadActivityLogs: (filters?: ActivityFilters) => Promise<void>;
  logAccess: (
    appId: string | undefined,
    permissionId: string | undefined,
    action: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN"
  ) => Promise<void>;
  selectLog: (log: ActivityLog) => void;
  deselectLog: () => void;
  updateFilters: (filters: Partial<ActivityFilters>) => void;
  clearFilters: () => void;
  getFilteredLogs: () => ActivityLog[];
  exportLogs: (format: "csv" | "json") => Promise<string>;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Create activity store
 */
export const useActivityStore = create<ActivityStoreState>((set, get) => ({
  // Initial state
  activityLogs: [],
  selectedLog: null,
  isLoading: false,
  error: null,
  filters: {},
  limit: 50,
  offset: 0,

  // Actions
  loadActivityLogs: async (filters?: ActivityFilters) => {
    set({ isLoading: true, error: null, offset: 0 });

    try {
      const logs = await activityLogService.getActivityLogs({
        ...filters,
        limit: get().limit,
        offset: 0,
      });

      set({
        activityLogs: logs,
        isLoading: false,
        filters: filters || {},
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load activity logs";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  logAccess: async (
    appId: string | undefined,
    permissionId: string | undefined,
    action: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN"
  ) => {
    try {
      await activityLogService.logAccess(appId, permissionId, action);

      // Refresh the logs
      await get().refresh();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to log access";
      set({ error: errorMessage });
      throw error;
    }
  },

  selectLog: (log: ActivityLog) => {
    set({ selectedLog: log });
  },

  deselectLog: () => {
    set({ selectedLog: null });
  },

  updateFilters: (newFilters: Partial<ActivityFilters>) => {
    set((state) => ({
      filters: {
        ...state.filters,
        ...newFilters,
      },
      offset: 0, // Reset offset when filters change
    }));

    // Auto-reload with new filters
    get().loadActivityLogs(newFilters);
  },

  clearFilters: () => {
    set({ filters: {}, offset: 0 });
    get().loadActivityLogs({});
  },

  getFilteredLogs: () => {
    // Filtering is done in the service, just return all loaded logs
    const { activityLogs } = get();
    return activityLogs;
  },

  exportLogs: async (format: "csv" | "json") => {
    try {
      const { filters } = get();
      return await activityLogService.exportLogs(format, filters);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to export logs";
      throw new Error(errorMessage);
    }
  },

  loadMore: async () => {
    const { offset, limit, filters } = get();
    set({ isLoading: true, error: null });

    try {
      const moreLogs = await activityLogService.getActivityLogs({
        ...filters,
        limit,
        offset: offset + limit,
      });

      set((state) => ({
        activityLogs: [...state.activityLogs, ...moreLogs],
        offset: offset + limit,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load more logs";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  refresh: async () => {
    const { filters } = get();
    set({ isLoading: true, error: null });

    try {
      const logs = await activityLogService.getActivityLogs({
        ...filters,
        limit: get().limit,
        offset: 0,
      });

      set({
        activityLogs: logs,
        isLoading: false,
        offset: 0,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to refresh logs";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },
}));
