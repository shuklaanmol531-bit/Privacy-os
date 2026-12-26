import { z } from "zod";

/**
 * Activity context metadata
 */
export interface ActivityContext {
  isScreenOn?: boolean;
  isOnWifi?: boolean;
  signalStrength?: number;
  batteryPercentage?: number;
  timeOfDay?: string;
}

/**
 * Activity log entry
 */
export interface ActivityLog {
  id: string;
  appId?: string;
  permissionId?: string;
  actionTaken: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN";
  timestamp: number;
  context?: ActivityContext;
  policyId?: string;
}

/**
 * Zod schema for ActivityContext
 */
export const ActivityContextSchema = z.object({
  isScreenOn: z.boolean().optional(),
  isOnWifi: z.boolean().optional(),
  signalStrength: z.number().optional(),
  batteryPercentage: z.number().min(0).max(100).optional(),
  timeOfDay: z.string().optional(),
});

/**
 * Zod schema for ActivityLog
 */
export const ActivityLogSchema = z.object({
  id: z.string().min(1),
  appId: z.string().optional(),
  permissionId: z.string().optional(),
  actionTaken: z.enum(["GRANTED", "DENIED", "PROMPTED", "OVERRIDDEN"]),
  timestamp: z.number().int().positive(),
  context: ActivityContextSchema.optional(),
  policyId: z.string().optional(),
});

export type ActivityLogInput = z.infer<typeof ActivityLogSchema>;
