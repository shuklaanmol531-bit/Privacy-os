/**
 * Validation schemas for all major data structures
 * Uses Zod for runtime type safety
 */

import { z } from "zod";
import {
  ApplicationSchema,
  PermissionSchema,
  PrivacyPolicySchema,
  ActivityLogSchema,
  MLTrainingDataSchema,
  InstalledAppSchema,
} from "@/types";

/**
 * Re-export all schemas for convenience
 */
export const Schemas = {
  Application: ApplicationSchema,
  Permission: PermissionSchema,
  PrivacyPolicy: PrivacyPolicySchema,
  ActivityLog: ActivityLogSchema,
  MLTrainingData: MLTrainingDataSchema,
  InstalledApp: InstalledAppSchema,
};

/**
 * Policy conditions schema
 */
export const PolicyConditionsSchema = z
  .object({
    timeWindow: z
      .object({
        startHour: z.number().min(0).max(23),
        endHour: z.number().min(0).max(23),
      })
      .optional(),
    wifiOnly: z.boolean().optional(),
    screenOnOnly: z.boolean().optional(),
    quota: z
      .object({
        maxAccessesPerHour: z.number().min(1),
      })
      .optional(),
  })
  .optional();

/**
 * Policy creation input schema
 */
export const CreatePolicyInputSchema = z.object({
  appId: z.string().min(1, "App ID is required"),
  permissionId: z.string().min(1, "Permission ID is required"),
  action: z.enum(["ALLOW", "DENY", "ASK", "ASK_ONCE"]),
  conditions: PolicyConditionsSchema,
});

/**
 * Dashboard stats schema
 */
export const DashboardStatsSchema = z.object({
  totalPolicies: z.number().min(0),
  verifiedPolicies: z.number().min(0),
  applicationsMonitored: z.number().min(0),
  pendingActions: z.number().min(0),
});

/**
 * Activity filter schema
 */
export const ActivityFilterSchema = z.object({
  appId: z.string().optional(),
  permissionId: z.string().optional(),
  actionTaken: z.string().optional(),
  startTime: z.number().optional(),
  endTime: z.number().optional(),
  limit: z.number().min(1).optional(),
  offset: z.number().min(0).optional(),
});

/**
 * ML model stats schema
 */
export const MLModelStatsSchema = z.object({
  isTrained: z.boolean(),
  trainingExamplesCount: z.number().min(0),
  lastTrainedAt: z.number().optional(),
  validationAccuracy: z.number().min(0).max(1).optional(),
  modelVersion: z.number().optional(),
  confidenceThreshold: z.number().min(0).max(1),
});

export type PolicyConditions = z.infer<typeof PolicyConditionsSchema>;
export type CreatePolicyInput = z.infer<typeof CreatePolicyInputSchema>;
export type DashboardStats = z.infer<typeof DashboardStatsSchema>;
export type ActivityFilter = z.infer<typeof ActivityFilterSchema>;
export type MLModelStats = z.infer<typeof MLModelStatsSchema>;
