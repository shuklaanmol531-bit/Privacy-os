import { z } from "zod";

/**
 * PermissionType enum
 * Supported device permissions for Privacy OS
 */
export enum PermissionType {
  LOCATION = "location",
  CAMERA = "camera",
  MICROPHONE = "microphone",
  PHOTOS = "photos",
  CONTACTS = "contacts",
  CALENDAR = "calendar",
  NOTIFICATIONS = "notifications",
  FILES = "files",
  CLIPBOARD = "clipboard",
  CALENDAR_READ = "calendar_read",
  CALENDAR_WRITE = "calendar_write",
}

/**
 * Platform type
 */
export type Platform = "ios" | "android";

/**
 * Permission interface
 * Represents a device permission with metadata
 */
export interface Permission {
  type: PermissionType;
  platform: Platform;
  description: string;
  icon?: string; // Unicode or emoji icon
  label?: string; // Human-readable label
  dangerous?: boolean; // Whether this is a dangerous permission
}

/**
 * Zod validator for Permission
 */
export const PermissionSchema = z.object({
  type: z.nativeEnum(PermissionType),
  platform: z.enum(["ios", "android"] as const),
  description: z.string().min(1, "Description is required"),
  dangerous: z.boolean().optional(),
});

export type PermissionInput = z.infer<typeof PermissionSchema>;

/**
 * Permission type union for simple permission references
 * Used in policies and application configurations
 */
export type PermissionTypeUnion = keyof typeof PermissionType;
