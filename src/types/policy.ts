import { z } from "zod";

/**
 * PolicyAction enum
 * Defines the action to take for a permission
 */
export enum PolicyAction {
  ALLOW = "ALLOW",
  BLOCK = "BLOCK",
  ALLOW_ONCE = "ALLOW_ONCE",
  ALLOW_ON_DEMAND = "ALLOW_ON_DEMAND",
}

/**
 * PolicyStatus enum
 * Tracks the verification and enforcement status of a policy
 */
export enum PolicyStatus {
  VERIFIED = "VERIFIED",
  NEEDS_USER_ACTION = "NEEDS_USER_ACTION",
  PENDING_VERIFICATION = "PENDING_VERIFICATION",
  UNSUPPORTED = "UNSUPPORTED",
  FAILED = "FAILED",
}

/**
 * PrivacyPolicy interface
 * Represents a user-defined privacy policy
 */
export interface PrivacyPolicy {
  id: string;
  naturalLanguageInput: string;
  applicationId: string;
  permission: string; // Permission type
  action: PolicyAction;
  status: PolicyStatus;
  createdAt: Date;
  updatedAt: Date;
  notes?: string; // Optional notes about the policy
}

/**
 * Zod validator for PrivacyPolicy
 */
export const PrivacyPolicySchema = z.object({
  id: z.string().min(1, "Policy ID is required"),
  naturalLanguageInput: z
    .string()
    .min(5, "Natural language input must be at least 5 characters")
    .max(1000, "Natural language input must not exceed 1000 characters"),
  applicationId: z.string().min(1, "Application ID is required"),
  permission: z.string().min(1, "Permission is required"),
  action: z.nativeEnum(PolicyAction),
  status: z.nativeEnum(PolicyStatus),
  createdAt: z
    .date()
    .or(z.string().datetime())
    .pipe(z.coerce.date()),
  updatedAt: z
    .date()
    .or(z.string().datetime())
    .pipe(z.coerce.date()),
  notes: z.string().optional(),
});

export type PrivacyPolicyInput = z.infer<typeof PrivacyPolicySchema>;

/**
 * Parsed policy representation
 * Result of natural language processing
 */
export interface ParsedPolicy {
  applicationId: string;
  permission: string;
  action: PolicyAction;
  confidence: number; // 0 to 1 confidence score
  reasoning: string; // Explanation of parsing result
}

/**
 * Zod validator for ParsedPolicy
 */
export const ParsedPolicySchema = z.object({
  applicationId: z.string().min(1),
  permission: z.string().min(1),
  action: z.nativeEnum(PolicyAction),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().min(1),
});

export type ParsedPolicyInput = z.infer<typeof ParsedPolicySchema>;
