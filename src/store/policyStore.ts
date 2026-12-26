/**
 * Policy Store
 * State management for policies
 * Uses Zustand for clean state management
 */

import { create } from "zustand";
import { PrivacyPolicy, PolicyStatus } from "@/types/policy";
import { policyService } from "@/services/policyService";

/**
 * Policy Store State
 */
interface PolicyStoreState {
  // Data
  policies: PrivacyPolicy[];
  selectedPolicy: PrivacyPolicy | null;

  // UI State
  isLoading: boolean;
  error: string | null;

  // Filters
  statusFilter?: PolicyStatus;
  appFilter?: string;

  // Actions
  loadPolicies: () => Promise<void>;
  createPolicy: (
    appId: string,
    permissionId: string,
    action: string,
    description: string
  ) => Promise<void>;
  updatePolicy: (
    policyId: string,
    updates: Partial<PrivacyPolicy>
  ) => Promise<void>;
  deletePolicy: (policyId: string) => Promise<void>;
  selectPolicy: (policy: PrivacyPolicy) => void;
  deselectPolicy: () => void;
  setStatusFilter: (status?: PolicyStatus) => void;
  setAppFilter: (appId?: string) => void;
  getFilteredPolicies: () => PrivacyPolicy[];
  clearAllPolicies: () => Promise<void>;
  getPoliciesForApp: (appId: string) => PrivacyPolicy[];
  getPoliciesByStatus: (status: PolicyStatus) => PrivacyPolicy[];
}

/**
 * Create policy store
 */
export const usePolicyStore = create<PolicyStoreState>((set, get) => ({
  // Initial state
  policies: [],
  selectedPolicy: null,
  isLoading: false,
  error: null,
  statusFilter: undefined,
  appFilter: undefined,

  // Actions
  loadPolicies: async () => {
    set({ isLoading: true, error: null });

    try {
      const policies = await policyService.getPolicies();
      set({ policies, isLoading: false });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load policies";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  createPolicy: async (
    appId: string,
    permissionId: string,
    action: string,
    description: string
  ) => {
    set({ isLoading: true, error: null });

    try {
      const newPolicy = await policyService.createPolicy(
        appId,
        permissionId,
        action as any,
        description
      );

      set((state) => ({
        policies: [newPolicy, ...state.policies],
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create policy";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updatePolicy: async (
    policyId: string,
    updates: Partial<PrivacyPolicy>
  ) => {
    set({ isLoading: true, error: null });

    try {
      await policyService.updatePolicy(policyId, updates);

      set((state) => ({
        policies: state.policies.map((p) =>
          p.id === policyId ? { ...p, ...updates } : p
        ),
        selectedPolicy:
          state.selectedPolicy?.id === policyId
            ? { ...state.selectedPolicy, ...updates }
            : state.selectedPolicy,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update policy";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deletePolicy: async (policyId: string) => {
    set({ isLoading: true, error: null });

    try {
      await policyService.deletePolicy(policyId);

      set((state) => ({
        policies: state.policies.filter((p) => p.id !== policyId),
        selectedPolicy:
          state.selectedPolicy?.id === policyId ? null : state.selectedPolicy,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete policy";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  selectPolicy: (policy: PrivacyPolicy) => {
    set({ selectedPolicy: policy });
  },

  deselectPolicy: () => {
    set({ selectedPolicy: null });
  },

  setStatusFilter: (status?: PolicyStatus) => {
    set({ statusFilter: status });
  },

  setAppFilter: (appId?: string) => {
    set({ appFilter: appId });
  },

  getFilteredPolicies: () => {
    const { policies, statusFilter, appFilter } = get();

    return policies.filter((policy) => {
      if (statusFilter && policy.status !== statusFilter) {
        return false;
      }
      if (appFilter && policy.applicationId !== appFilter) {
        return false;
      }
      return true;
    });
  },

  clearAllPolicies: async () => {
    set({ isLoading: true, error: null });

    try {
      await policyService.clearAllPolicies();
      set({
        policies: [],
        selectedPolicy: null,
        isLoading: false,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to clear policies";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  getPoliciesForApp: (appId: string) => {
    const { policies } = get();
    return policies.filter((p) => p.applicationId === appId);
  },

  getPoliciesByStatus: (status: PolicyStatus) => {
    const { policies } = get();
    return policies.filter((p) => p.status === status);
  },
}));
