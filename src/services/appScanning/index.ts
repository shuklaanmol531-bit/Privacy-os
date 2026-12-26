/**
 * App Scanning Service
 * Platform-agnostic interface for scanning installed applications
 */

import { Platform } from "react-native";
import { InstalledApp, AppCategory } from "@/types";
import { Permission } from "@/services/database/permissionDao";
import { AndroidScanner } from "./androidScanner";
import { IOSScanner } from "./iosScanner";

export interface ScanProgress {
  current: number;
  total: number;
  percentage: number;
  currentApp?: string;
}

/**
 * AppScanningService class
 */
export class AppScanningService {
  private androidScanner: AndroidScanner | null = null;
  private iosScanner: IOSScanner | null = null;

  constructor() {
    if (Platform.OS === "android") {
      this.androidScanner = new AndroidScanner();
    } else if (Platform.OS === "ios") {
      this.iosScanner = new IOSScanner();
    }
  }

  /**
   * Scan and return list of installed apps
   */
  async scanInstalledApps(): Promise<InstalledApp[]> {
    if (Platform.OS === "android" && this.androidScanner) {
      return this.androidScanner.scanInstalledApps();
    } else if (Platform.OS === "ios" && this.iosScanner) {
      return this.iosScanner.scanInstalledApps();
    }

    console.warn("App scanning not supported on this platform");
    return [];
  }

  /**
   * Get permissions for a specific app
   */
  async getAppPermissions(packageId: string): Promise<Permission[]> {
    if (Platform.OS === "android" && this.androidScanner) {
      return this.androidScanner.getAppPermissions(packageId);
    } else if (Platform.OS === "ios" && this.iosScanner) {
      return this.iosScanner.getAppPermissions(packageId);
    }

    return [];
  }

  /**
   * Categorize app based on metadata
   */
  categorizeApp(app: InstalledApp): AppCategory {
    if (!app.category) {
      return AppCategory.TOOLS;
    }

    // Map package name and category hints
    const categoryLower = app.category.toLowerCase();
    const packageLower = app.packageId.toLowerCase();

    if (categoryLower.includes("social") || packageLower.includes("facebook") || packageLower.includes("twitter")) {
      return AppCategory.SOCIAL;
    }
    if (categoryLower.includes("game")) {
      return AppCategory.GAMES;
    }
    if (categoryLower.includes("health") || packageLower.includes("health")) {
      return AppCategory.HEALTH;
    }
    if (categoryLower.includes("finance") || packageLower.includes("banking")) {
      return AppCategory.FINANCE;
    }
    if (categoryLower.includes("message") || packageLower.includes("whatsapp") || packageLower.includes("telegram")) {
      return AppCategory.MESSAGING;
    }
    if (categoryLower.includes("media") || categoryLower.includes("video") || categoryLower.includes("photo")) {
      return AppCategory.MEDIA;
    }
    if (categoryLower.includes("productivity") || categoryLower.includes("office")) {
      return AppCategory.PRODUCTIVITY;
    }
    if (categoryLower.includes("system") || packageLower.startsWith("com.android")) {
      return AppCategory.SYSTEM;
    }

    return AppCategory.TOOLS;
  }

  /**
   * Scan with progress callback
   */
  async scanWithProgress(
    onProgress: (progress: ScanProgress) => void
  ): Promise<InstalledApp[]> {
    try {
      const apps = await this.scanInstalledApps();
      const total = apps.length;

      // Emit progress updates
      for (let i = 0; i < apps.length; i++) {
        const app = apps[i];
        const percentage = Math.round(((i + 1) / total) * 100);

        onProgress({
          current: i + 1,
          total,
          percentage,
          currentApp: app.appName,
        });

        // Small delay to allow UI to update
        await new Promise((resolve) => setTimeout(resolve, 10));
      }

      return apps;
    } catch (error) {
      console.error("Error during app scan:", error);
      throw error;
    }
  }
}

// Singleton instance
let appScanningInstance: AppScanningService | null = null;

export function getAppScanningService(): AppScanningService {
  if (!appScanningInstance) {
    appScanningInstance = new AppScanningService();
  }
  return appScanningInstance;
}

export const appScanningService = getAppScanningService();
