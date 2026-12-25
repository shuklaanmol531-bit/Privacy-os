import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  PrivacyPolicy,
  DashboardStats,
  PolicyStatus,
  PrivacyPolicySchema,
} from "@/types";
import { SAMPLE_POLICIES } from "@/constants";
import { asyncStorageImpl } from "@/utils/storage";
import { activityLogService } from "@/services/activityLog";
import { z } from "zod";

interface PolicyState {
  // State
  policies: PrivacyPolicy[];
  selectedPolicy: PrivacyPolicy | null;
  isLoading: boolean;
  error: string | null;
  shouldShowOnboarding: boolean;
  hasSeeded: boolean;
  _hasHydrated: boolean;

  // Actions
  initializeStore: () => Promise<void>;
  initializePolicies: () => Promise<void>;
  addPolicy: (policy: PrivacyPolicy) => Promise<void>;
  updatePolicy: (id: string, policy: Partial<PrivacyPolicy>) => Promise<void>;
  deletePolicy: (id: string) => Promise<void>;
  selectPolicy: (id: string | null) => void;
  completeOnboarding: () => void;
  clearError: () => void;
  getPoliciesForApp: (appId: string) => PrivacyPolicy[];
  getPoliciesByStatus: (status: PolicyStatus) => PrivacyPolicy[];
  getStats: () => DashboardStats;
  clearAllData: () => Promise<void>;
  setHydrated: () => void;
}

export const usePolicyStore = create<PolicyState>()(
  persist(
    (set, get) => ({
      // Initial state
      policies: [],
      selectedPolicy: null,
      isLoading: false,
      error: null,
      shouldShowOnboarding: true,
      hasSeeded: false,
      _hasHydrated: false,

      // Initialize the entire store (called on app start)
      initializeStore: async () => {
        set({ isLoading: true, error: null });
        try {
          // Only seed sample data on first run
          const { hasSeeded, policies } = get();
          
          if (!hasSeeded && policies.length === 0) {
            set({ policies: SAMPLE_POLICIES, hasSeeded: true });
          }
          
          set({ isLoading: false });
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : "Failed to initialize app";
          set({ error: errorMessage, isLoading: false });
        }
      },

      // Initialize policies from storage/database
      initializePolicies: async () => {
        set({ isLoading: true, error: null });
        try {
          // In production, this would load from SQLite via a service
          // For now, policies persist via Zustand middleware
          set({ isLoading: false });
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : "Failed to initialize policies";
          set({ error: errorMessage, isLoading: false });
        }
      },

      // Add a new policy
      addPolicy: async (policy: PrivacyPolicy) => {
        set({ error: null });
        try {
          // Validate policy with Zod
          PrivacyPolicySchema.parse(policy);

          set((state) => ({
            policies: [...state.policies, policy],
          }));

          // Log the activity
          activityLogService.logPolicyCreated(
            policy.id,
            policy.applicationId,
            policy.applicationId,
            policy.permission,
            policy.action
          );
        } catch (err) {
          let errorMessage = "Failed to add policy";
          if (err instanceof z.ZodError) {
            errorMessage = err.issues
              .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
              .join("; ");
          } else if (err instanceof Error) {
            errorMessage = err.message;
          }
          set({ error: errorMessage });
          throw new Error(errorMessage);
        }
      },

      // Update an existing policy
      updatePolicy: async (id: string, updates: Partial<PrivacyPolicy>) => {
        set({ error: null });
        try {
          const { policies } = get();
          const policy = policies.find((p) => p.id === id);
          
          set((state) => ({
            policies: state.policies.map((p) =>
              p.id === id
                ? {
                    ...p,
                    ...updates,
                    updatedAt: new Date(),
                  }
                : p
            ),
            selectedPolicy:
              state.selectedPolicy?.id === id
                ? {
                    ...state.selectedPolicy,
                    ...updates,
                    updatedAt: new Date(),
                  }
                : state.selectedPolicy,
          }));

          // Log the activity
          if (policy) {
            activityLogService.logPolicyUpdated(id, policy.applicationId, policy.applicationId, updates);
          }
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : "Failed to update policy";
          set({ error: errorMessage });
          throw new Error(errorMessage);
        }
      },

      // Delete a policy
      deletePolicy: async (id: string) => {
        set({ error: null });
        try {
          const { policies } = get();
          const policy = policies.find((p) => p.id === id);

          set((state) => ({
            policies: state.policies.filter((p) => p.id !== id),
            selectedPolicy:
              state.selectedPolicy?.id === id ? null : state.selectedPolicy,
          }));

          // Log the activity
          if (policy) {
            activityLogService.logPolicyDeleted(id, policy.applicationId, policy.applicationId, policy.permission);
          }
        } catch (err) {
          const errorMessage =
            err instanceof Error ? err.message : "Failed to delete policy";
          set({ error: errorMessage });
          throw new Error(errorMessage);
        }
      },

      // Select a policy for viewing/editing
      selectPolicy: (id: string | null) => {
        const { policies } = get();
        const policy = id ? policies.find((p) => p.id === id) : null;
        set({ selectedPolicy: policy ?? null });
      },

      // Complete onboarding and move to main app
      completeOnboarding: () => {
        set({ shouldShowOnboarding: false });
      },

      // Clear error state
      clearError: () => {
        set({ error: null });
      },

      // Clear all policies and logs but keep onboarding status
      clearAllData: async () => {
        set({
          policies: [],
          selectedPolicy: null,
          error: null,
        });
      },

      // Mark store as hydrated
      setHydrated: () => {
        set({ _hasHydrated: true });
      },

      // Get policies for a specific application
      getPoliciesForApp: (appId: string) => {
        const { policies } = get();
        return policies.filter((p) => p.applicationId === appId);
      },

      // Get policies by status
      getPoliciesByStatus: (status: PolicyStatus) => {
        const { policies } = get();
        return policies.filter((p) => p.status === status);
      },

      // Get dashboard statistics
      getStats: () => {
        const { policies } = get();
        const verifiedCount = policies.filter(
          (p) => p.status === PolicyStatus.VERIFIED
        ).length;
        const applicationsMonitored = new Set(
          policies.map((p) => p.applicationId)
        ).size;
        const pendingActionsCount = policies.filter(
          (p) => p.status === PolicyStatus.NEEDS_USER_ACTION
        ).length;

        return {
          totalPolicies: policies.length,
          verifiedPolicies: verifiedCount,
          applicationsMonitored,
          pendingActions: pendingActionsCount,
        };
      },
    }),
    {
      name: "policy-store",
      version: 1,
      storage: asyncStorageImpl,
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated();
        }
      },
      migrate: (persistedState: any) => {
        // Handle migrations if schema changes
        return persistedState;
      },
    }
  )
);
