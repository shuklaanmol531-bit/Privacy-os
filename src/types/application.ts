import { z } from "zod";

/**
 * ApplicationCategory enum
 * Categorizes different types of applications
 */
export enum ApplicationCategory {
  AI = "AI",
  SOCIAL_MEDIA = "SOCIAL_MEDIA",
  PRODUCTIVITY = "PRODUCTIVITY",
  UTILITY = "UTILITY",
  SYSTEM = "SYSTEM",
  HEALTH = "HEALTH",
  FINANCE = "FINANCE",
  MESSAGING = "MESSAGING",
}

/**
 * Platform availability type
 */
export type PlatformAvailability = "ios" | "android";

/**
 * Application interface
 * Represents an application that can be managed by Privacy OS
 */
export interface Application {
  id: string;
  name: string;
  category: ApplicationCategory;
  platformAvailability: PlatformAvailability[];
  icon: string; // URI or base64 string
  supportedPermissions: string[]; // Array of permission keys
}

/**
 * Zod validator for Application
 */
export const ApplicationSchema = z.object({
  id: z.string().min(1, "Application ID is required"),
  name: z.string().min(1, "Application name is required").max(255),
  category: z.nativeEnum(ApplicationCategory),
  platformAvailability: z
    .array(z.enum(["ios", "android"] as const))
    .min(1, "At least one platform must be supported"),
  icon: z.string().url("Icon must be a valid URL or URI").or(z.string().min(1)),
  supportedPermissions: z
    .array(z.string())
    .min(1, "At least one permission must be supported"),
});

export type ApplicationInput = z.infer<typeof ApplicationSchema>;
