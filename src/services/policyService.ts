/**
 * PolicyService
 * Manages privacy policy creation, retrieval, and enforcement
 * Uses localStorage for web, can be extended to SQLite for native
 */

import { PrivacyPolicy, PolicyStatus, PolicyAction } from "@/types/policy";
import { MLService, mlService } from "./mlService";

/**
 * Simple ID generator
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * PolicyService
 * Handles all policy-related operations
 */
export class PolicyService {
  private mlService: MLService;
  private policies: Map<string, PrivacyPolicy> = new Map();
  private initialized = false;

  constructor(mlService: MLService) {
    this.mlService = mlService;
    this.loadFromStorage();
  }

  /**
   * Load policies from localStorage
   */
  private loadFromStorage(): void {
    if (this.initialized) return;
    try {
      if (typeof localStorage !== "undefined") {
        const data = localStorage.getItem("privacyos_policies");
        if (data) {
          const policies = JSON.parse(data) as PrivacyPolicy[];
          policies.forEach((p) => this.policies.set(p.id, p));
        }
      }
    } catch (error) {
      console.error("Failed to load policies from storage:", error);
    }
    this.initialized = true;
  }

  /**
   * Save policies to localStorage
   */
  private saveToStorage(): void {
    try {
      if (typeof localStorage !== "undefined") {
        const policies = Array.from(this.policies.values());
        localStorage.setItem("privacyos_policies", JSON.stringify(policies));
      }
    } catch (error) {
      console.error("Failed to save policies to storage:", error);
    }
  }

  /**
   * Create a new policy
   */
  async createPolicy(
    appId: string,
    permissionId: string,
    action: string,
    description: string
  ): Promise<PrivacyPolicy> {
    const policy: PrivacyPolicy = {
      id: generateId(),
      naturalLanguageInput: description,
      applicationId: appId,
      permission: permissionId,
      action: action as PolicyAction,
      status: PolicyStatus.PENDING_VERIFICATION,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.policies.set(policy.id, policy);
    this.saveToStorage();

    // Record for ML training
    const mlDecision = action === "ALLOW" ? "ALLOW" : action === "BLOCK" ? "DENY" : "ASK";
    this.mlService.recordUserDecision(appId, permissionId, mlDecision);

    return policy;
  }

  /**
   * Get all policies
   */
  async getPolicies(): Promise<PrivacyPolicy[]> {
    this.loadFromStorage();
    return Array.from(this.policies.values());
  }

  /**
   * Get policy by ID
   */
  async getPolicy(policyId: string): Promise<PrivacyPolicy | null> {
    this.loadFromStorage();
    return this.policies.get(policyId) || null;
  }

  /**
   * Get policies for a specific app
   */
  async getPoliciesForApp(appId: string): Promise<PrivacyPolicy[]> {
    this.loadFromStorage();
    return Array.from(this.policies.values()).filter((p) => p.applicationId === appId);
  }

  /**
   * Get policies by status
   */
  async getPoliciesByStatus(status: PolicyStatus): Promise<PrivacyPolicy[]> {
    this.loadFromStorage();
    return Array.from(this.policies.values()).filter((p) => p.status === status);
  }

  /**
   * Update a policy
   */
  async updatePolicy(
    policyId: string,
    updates: Partial<PrivacyPolicy>
  ): Promise<PrivacyPolicy | null> {
    const policy = this.policies.get(policyId);
    if (!policy) return null;

    const updated = { ...policy, ...updates, updatedAt: new Date() };
    this.policies.set(policyId, updated);
    this.saveToStorage();

    return updated;
  }

  /**
   * Delete a policy
   */
  async deletePolicy(policyId: string): Promise<void> {
    this.policies.delete(policyId);
    this.saveToStorage();
  }

  /**
   * Evaluate if a permission should be allowed
   */
  async evaluatePolicyForPermission(
    appId: string,
    permissionId: string
  ): Promise<PolicyAction> {
    const policies = await this.getPoliciesForApp(appId);
    const matchingPolicy = policies.find((p) => p.permission === permissionId);

    if (matchingPolicy && matchingPolicy.status === PolicyStatus.VERIFIED) {
      return matchingPolicy.action;
    }

    // No explicit policy - use ML recommendation
    const mlPrediction = await this.mlService.predictPolicy(appId, permissionId);
    if (mlPrediction && mlPrediction.confidence > 0.7) {
      return this._actionFromPrediction(mlPrediction.recommendation);
    }

    // Default: ask the user
    return PolicyAction.ALLOW_ON_DEMAND;
  }

  /**
   * Clear all policies
   */
  async clearAllPolicies(): Promise<void> {
    this.policies.clear();
    this.saveToStorage();
  }

  /**
   * Get statistics
   */
  async getDashboardStats(): Promise<{
    totalPolicies: number;
    verifiedPolicies: number;
    pendingPolicies: number;
    failedPolicies: number;
  }> {
    const policies = await this.getPolicies();

    return {
      totalPolicies: policies.length,
      verifiedPolicies: policies.filter((p) => p.status === PolicyStatus.VERIFIED).length,
      pendingPolicies: policies.filter(
        (p) =>
          p.status === PolicyStatus.PENDING_VERIFICATION ||
          p.status === PolicyStatus.NEEDS_USER_ACTION
      ).length,
      failedPolicies: policies.filter((p) => p.status === PolicyStatus.FAILED).length,
    };
  }

  /**
   * Convert ML recommendation to policy action
   */
  private _actionFromPrediction(
    recommendation: "ALLOW" | "DENY" | "ASK"
  ): PolicyAction {
    switch (recommendation) {
      case "ALLOW":
        return PolicyAction.ALLOW;
      case "DENY":
        return PolicyAction.BLOCK;
      case "ASK":
        return PolicyAction.ALLOW_ON_DEMAND;
      default:
        return PolicyAction.ALLOW_ON_DEMAND;
    }
  }
}

// Singleton instance
let instance: PolicyService | null = null;

/**
 * Get or create policy service
 */
export function getPolicyService(): PolicyService {
  if (!instance) {
    instance = new PolicyService(mlService);
  }
  return instance;
}

export const policyService = getPolicyService();
