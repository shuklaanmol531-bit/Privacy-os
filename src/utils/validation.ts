import {
  Application,
  PermissionType,
  PolicyAction,
  ApplicationSchema as AppSchema,
  PrivacyPolicySchema as PolicySchema,
} from "@/types";

/**
 * Validation functions
 */

export function validateApplication(data: unknown): Application {
  return AppSchema.parse(data);
}

export function validatePrivacyPolicy(data: unknown) {
  return PolicySchema.parse(data);
}

export function isValidPermission(permission: string): boolean {
  return Object.values(PermissionType).includes(permission as PermissionType);
}

export function isValidPolicyAction(action: string): action is PolicyAction {
  return Object.values(PolicyAction).includes(action as PolicyAction);
}
