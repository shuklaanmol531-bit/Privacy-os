/**
 * Policy Enforcement Service
 * Evaluates and enforces privacy policies
 */

import { InstalledApp } from "@/types";
import { Permission } from "@/services/database/permissionDao";
import { ActivityContext } from "@/types";

export type PolicyAction =
  | "ALLOW"
  | "DENY"
  | "ASK"
  | "ASK_ONCE";

export interface PolicyConditions {
  timeWindow?: {
    startHour: number;
    endHour: number;
  };
  wifiOnly?: boolean;
  screenOnOnly?: boolean;
  quota?: {
    maxAccessesPerHour: number;
  };
}

/**
 * PolicyEnforcementService class
 */
export class PolicyEnforcementService {
  private promptTimeouts: Map<string, NodeJS.Timeout> = new Map();
  private highFrequencyRequests: Map<string, number[]> = new Map();

  /**
   * Evaluate policy for a permission request
   */
  async evaluatePolicy(
    appId: string,
    permissionId: string
  ): Promise<PolicyAction> {
    // Check high-frequency suppression
    const suppressionKey = `${appId}:${permissionId}`;
    const now = Date.now();
    const oneMinuteAgo = now - 60 * 1000;

    if (!this.highFrequencyRequests.has(suppressionKey)) {
      this.highFrequencyRequests.set(suppressionKey, [now]);
    } else {
      const timestamps = this.highFrequencyRequests.get(suppressionKey)!;
      const recentRequests = timestamps.filter((t) => t > oneMinuteAgo);

      if (recentRequests.length >= 5) {
        // High frequency suppression - use previous decision
        return "ASK";
      }

      recentRequests.push(now);
      this.highFrequencyRequests.set(suppressionKey, recentRequests);
    }

    // In a real implementation, would lookup policy and ML model
    return "ASK";
  }

  /**
   * Enforce a policy action
   */
  async enforceAction(
    action: PolicyAction,
    appId: string,
    permission: string
  ): Promise<void> {
    switch (action) {
      case "ALLOW":
        // Grant permission
        break;
      case "DENY":
        // Deny permission
        break;
      case "ASK":
        // Show prompt (handled in showPrompt)
        break;
      case "ASK_ONCE":
        // Show prompt once per session
        break;
    }
  }

  /**
   * Show prompt to user
   */
  async showPrompt(
    app: InstalledApp,
    permission: Permission
  ): Promise<"allow" | "deny" | "ask_next_time"> {
    // This would show a Material Design 3 dialog in a real implementation
    // For now, return a default response
    console.debug(`Prompt: Allow ${app.appName} to access ${permission.permissionName}?`);
    
    return "ask_next_time";
  }

  /**
   * Evaluate conditions
   */
  evaluateConditions(
    conditions: PolicyConditions | undefined,
    context: ActivityContext
  ): boolean {
    if (!conditions) {
      return true; // No conditions, allow
    }

    // Check time window
    if (conditions.timeWindow) {
      const now = new Date();
      const hours = now.getHours();
      const { startHour, endHour } = conditions.timeWindow;

      if (hours < startHour || hours >= endHour) {
        return false;
      }
    }

    // Check Wi-Fi only
    if (conditions.wifiOnly && !context.isOnWifi) {
      return false;
    }

    // Check screen on only
    if (conditions.screenOnOnly && !context.isScreenOn) {
      return false;
    }

    return true;
  }

  /**
   * Clear high-frequency cache
   */
  clearHighFrequencyCache(): void {
    this.highFrequencyRequests.clear();
  }
}

// Singleton instance
let enforcementInstance: PolicyEnforcementService | null = null;

export function getPolicyEnforcementService(): PolicyEnforcementService {
  if (!enforcementInstance) {
    enforcementInstance = new PolicyEnforcementService();
  }
  return enforcementInstance;
}

export const policyEnforcementService = getPolicyEnforcementService();
