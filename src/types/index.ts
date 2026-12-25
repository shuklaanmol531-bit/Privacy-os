// Re-export application types
export {
  ApplicationCategory,
  type Application,
  type PlatformAvailability,
  ApplicationSchema,
  type ApplicationInput,
} from "./application";

// Re-export permission types
export {
  PermissionType,
  type Permission,
  type Platform,
  type PermissionTypeUnion,
  PermissionSchema,
  type PermissionInput,
} from "./permission";

// Re-export policy types
export {
  PolicyAction,
  PolicyStatus,
  type PrivacyPolicy,
  PrivacyPolicySchema,
  type PrivacyPolicyInput,
  type ParsedPolicy,
  ParsedPolicySchema,
  type ParsedPolicyInput,
} from "./policy";

/**
 * Activity Log Entry
 * Records events related to policies and permissions
 */
export type ActivityLogEventType =
  | "policy_created"
  | "user_action_required"
  | "permission_verified"
  | "policy_changed"
  | "error_occurred"
  | "unsupported_operation";

export interface ActivityLogEntry {
  id: string;
  eventType: ActivityLogEventType;
  policyId?: string;
  applicationId?: string;
  message: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Dashboard Stats
 * Summary statistics for the dashboard
 */
export interface DashboardStats {
  totalPolicies: number;
  verifiedPolicies: number;
  applicationsMonitored: number;
  pendingActions: number;
}
