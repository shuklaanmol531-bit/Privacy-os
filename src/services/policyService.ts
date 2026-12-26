/**
 * PolicyService
 * Manages privacy policy creation, retrieval, and enforcement
 */

import { v4 as uuidv4 } from "uuid";
import { PrivacyPolicy, PolicyStatus, PolicyAction } from "@/types/policy";
import { databaseService } from "./database/db";
import { MLService, mlService } from "./mlService";

/**
 * PolicyService
 * Handles all policy-related operations
 */
export class PolicyService {
  private mlService: MLService;

  constructor(mlService: MLService) {
    this.mlService = mlService;
  }

  /**
   * Create a new policy
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   * @param action Policy action (ALLOW, DENY, ASK, ASK_ONCE)
   * @param description Natural language description
   * @returns Created policy
   */
  async createPolicy(
    appId: string,
    permissionId: string,
    action: PolicyAction,
    description: string
  ): Promise<PrivacyPolicy> {
    const policy: PrivacyPolicy = {
      id: uuidv4(),
      naturalLanguageInput: description,
      applicationId: appId,
      permission: permissionId,
      action,
      status: PolicyStatus.PENDING_VERIFICATION,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await databaseService.createPolicy(policy);

    // Log this in ML training data - convert PolicyAction to ML decision
    const mlDecision = action === PolicyAction.ALLOW ? "ALLOW" :
                       action === PolicyAction.BLOCK ? "DENY" : "ASK";
    this.mlService.recordUserDecision(appId, permissionId, mlDecision);

    return policy;
  }

  /**
   * Get all policies
   *
   * @returns Array of all policies
   */
  async getPolicies(): Promise<PrivacyPolicy[]> {
    return databaseService.getPolicies();
  }

  /**
   * Get policy by ID
   *
   * @param policyId Policy ID
   * @returns Policy or null
   */
  async getPolicy(policyId: string): Promise<PrivacyPolicy | null> {
    return databaseService.getPolicyById(policyId);
  }

  /**
   * Get policies for a specific app
   *
   * @param appId Application ID
   * @returns Array of policies for this app
   */
  async getPoliciesForApp(appId: string): Promise<PrivacyPolicy[]> {
    return databaseService.getPoliciesByApplicationId(appId);
  }

  /**
   * Get policies by status
   *
   * @param status Policy status
   * @returns Array of policies with given status
   */
  async getPoliciesByStatus(status: PolicyStatus): Promise<PrivacyPolicy[]> {
    return databaseService.getPoliciesByStatus(status);
  }

  /**
   * Update a policy
   *
   * @param policyId Policy ID
   * @param updates Partial policy updates
   * @returns Updated policy
   */
  async updatePolicy(
    policyId: string,
    updates: Partial<PrivacyPolicy>
  ): Promise<PrivacyPolicy | null> {
    await databaseService.updatePolicy(policyId, updates);
    return this.getPolicy(policyId);
  }

  /**
   * Delete a policy
   *
   * @param policyId Policy ID
   */
  async deletePolicy(policyId: string): Promise<void> {
    await databaseService.deletePolicy(policyId);
  }

  /**
   * Evaluate if a permission should be allowed based on policies
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   * @returns Action to take: ALLOW, DENY, ASK, or ASK_ONCE
   */
  async evaluatePolicyForPermission(
    appId: string,
    permissionId: string
  ): Promise<PolicyAction> {
    // Get all policies for this app and permission
    const policies = await this.getPoliciesForApp(appId);
    const matchingPolicy = policies.find((p) => p.permission === permissionId);

    if (matchingPolicy && matchingPolicy.status === PolicyStatus.VERIFIED) {
      return matchingPolicy.action;
    }

    // No explicit policy found - use ML recommendation
    const mlPrediction = await this.mlService.predictPolicy(appId, permissionId);
    if (mlPrediction && mlPrediction.confidence > 0.7) {
      return this._actionFromPrediction(mlPrediction.recommendation);
    }

    // Default: ask the user
    return PolicyAction.ALLOW_ON_DEMAND;
  }

  /**
   * Get policies with ML recommendations
   *
   * @returns Array of policies with ML confidence scores
   */
  async getPoliciesWithRecommendations(): Promise<
    Array<PrivacyPolicy & { mlConfidence?: number; mlRecommendation?: string }>
  > {
    const policies = await this.getPolicies();

    return Promise.all(
      policies.map(async (policy) => {
        const prediction = await this.mlService.predictPolicy(
          policy.applicationId,
          policy.permission
        );
        return {
          ...policy,
          mlConfidence: prediction?.confidence,
          mlRecommendation: prediction?.recommendation,
        };
      })
    );
  }

  /**
   * Get dashboard statistics
   *
   * @returns Stats object
   */
  async getDashboardStats(): Promise<{
    totalPolicies: number;
    verifiedPolicies: number;
    pendingPolicies: number;
    failedPolicies: number;
  }> {
    const policies = await this.getPolicies();
    const stats = await databaseService.getStatistics();

    return {
      totalPolicies: stats.totalPolicies,
      verifiedPolicies: stats.policiesByStatus[PolicyStatus.VERIFIED] || 0,
      pendingPolicies:
        (stats.policiesByStatus[PolicyStatus.PENDING_VERIFICATION] || 0) +
        (stats.policiesByStatus[PolicyStatus.NEEDS_USER_ACTION] || 0),
      failedPolicies: stats.policiesByStatus[PolicyStatus.FAILED] || 0,
    };
  }

  /**
   * Clear all policies
   * WARNING: This cannot be undone
   */
  async clearAllPolicies(): Promise<void> {
    await databaseService.clearAllPolicies();
  }

  /**
   * Convert ML recommendation to policy action
   * @private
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
 *
 * @returns PolicyService instance
 */
export function getPolicyService(): PolicyService {
  if (!instance) {
    instance = new PolicyService(mlService);
  }
  return instance;
}

export const policyService = getPolicyService();
