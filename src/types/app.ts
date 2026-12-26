import { z } from "zod";

/**
 * Installed application
 */
export interface InstalledApp {
  id: string;
  packageId: string;
  appName: string;
  icon?: string | null;
  version?: string;
  installerSource?: string;
  category?: string;
  isSystemApp?: boolean;
  scannedAt: number;
  firstSeen: number;
  lastSeen: number;
  permissions?: string[];
}

/**
 * App category enum
 */
export enum AppCategory {
  SOCIAL = "social",
  PRODUCTIVITY = "productivity",
  GAMES = "games",
  SYSTEM = "system",
  UTILITIES = "utilities",
  HEALTH = "health",
  FINANCE = "finance",
  MESSAGING = "messaging",
  MEDIA = "media",
  TOOLS = "tools",
}

/**
 * Zod schema for InstalledApp
 */
export const InstalledAppSchema = z.object({
  id: z.string().min(1),
  packageId: z.string().min(1),
  appName: z.string().min(1),
  icon: z.string().optional().nullable(),
  version: z.string().optional(),
  installerSource: z.string().optional(),
  category: z.string().optional(),
  isSystemApp: z.boolean().optional(),
  scannedAt: z.number().int().positive(),
  firstSeen: z.number().int().positive(),
  lastSeen: z.number().int().positive(),
  permissions: z.array(z.string()).optional(),
});

export type InstalledAppInput = z.infer<typeof InstalledAppSchema>;
