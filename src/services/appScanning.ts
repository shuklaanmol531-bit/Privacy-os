/**
 * AppScanningService
 * Cross-platform app scanning service
 * Scans installed applications and retrieves permission information
 */

import { InstalledApp } from "@/types/app";

/**
 * Simple ID generator (no crypto dependency)
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Mock app data for development
 * In production, this would use native modules like react-native-get-installed-apps
 */
const MOCK_APPS: InstalledApp[] = [
  {
    id: generateId(),
    packageId: "com.google.android.apps.maps",
    appName: "Google Maps",
    version: "10.50.0",
    installerSource: "com.android.vending",
    category: "navigation",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 90 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "camera", "contacts"],
  },
  {
    id: generateId(),
    packageId: "com.facebook.katana",
    appName: "Facebook",
    version: "425.0",
    installerSource: "com.android.vending",
    category: "social",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 180 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "camera", "microphone", "contacts", "calendar"],
  },
  {
    id: generateId(),
    packageId: "com.whatsapp",
    appName: "WhatsApp",
    version: "24.2.0",
    installerSource: "com.android.vending",
    category: "messaging",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "camera", "microphone", "contacts"],
  },
  {
    id: generateId(),
    packageId: "com.google.android.gm",
    appName: "Gmail",
    version: "2024.1.5",
    installerSource: "com.android.vending",
    category: "productivity",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 200 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["contacts", "calendar"],
  },
  {
    id: generateId(),
    packageId: "com.spotify.music",
    appName: "Spotify",
    version: "8.8.0",
    installerSource: "com.android.vending",
    category: "media",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 120 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["microphone", "calendar"],
  },
  {
    id: uuidv4(),
    packageId: "com.instagram.android",
    appName: "Instagram",
    version: "346.0",
    installerSource: "com.android.vending",
    category: "social",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 150 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "camera", "microphone", "contacts", "photos"],
  },
  {
    id: uuidv4(),
    packageId: "com.google.android.apps.translate",
    appName: "Google Translate",
    version: "7.14",
    installerSource: "com.android.vending",
    category: "utilities",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 60 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["microphone"],
  },
  {
    id: uuidv4(),
    packageId: "com.paypal.android.p2pmobile",
    appName: "PayPal",
    version: "10.4.0",
    installerSource: "com.android.vending",
    category: "finance",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 100 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["contacts", "camera"],
  },
  {
    id: uuidv4(),
    packageId: "com.fitbit.FitbitMobile",
    appName: "Fitbit",
    version: "4.3.0",
    installerSource: "com.android.vending",
    category: "health",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 45 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "calendar"],
  },
  {
    id: uuidv4(),
    packageId: "com.microsoft.office.outlook",
    appName: "Microsoft Outlook",
    version: "4.2470.0",
    installerSource: "com.android.vending",
    category: "productivity",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 75 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["contacts", "calendar", "files"],
  },
  {
    id: uuidv4(),
    packageId: "com.twitter.android",
    appName: "X (Twitter)",
    version: "10.6.0",
    installerSource: "com.android.vending",
    category: "social",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 180 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "camera", "microphone"],
  },
  {
    id: uuidv4(),
    packageId: "com.reddit.frontpage",
    appName: "Reddit",
    version: "2024.1.0",
    installerSource: "com.android.vending",
    category: "social",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 120 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["camera", "microphone"],
  },
  {
    id: uuidv4(),
    packageId: "com.google.android.apps.photos",
    appName: "Google Photos",
    version: "6.52",
    installerSource: "com.android.vending",
    category: "media",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 200 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["photos", "files"],
  },
  {
    id: uuidv4(),
    packageId: "com.dropbox.android",
    appName: "Dropbox",
    version: "318.0",
    installerSource: "com.android.vending",
    category: "utilities",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 90 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["photos", "files", "contacts"],
  },
  {
    id: uuidv4(),
    packageId: "com.microsoft.onedrive",
    appName: "OneDrive",
    version: "13.19",
    installerSource: "com.android.vending",
    category: "utilities",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 110 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["photos", "files"],
  },
  {
    id: uuidv4(),
    packageId: "com.slack",
    appName: "Slack",
    version: "24.0.0",
    installerSource: "com.android.vending",
    category: "productivity",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 140 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["microphone", "contacts", "camera"],
  },
  {
    id: uuidv4(),
    packageId: "com.zoom.videomeetings",
    appName: "Zoom",
    version: "5.17.0",
    installerSource: "com.android.vending",
    category: "productivity",
    isSystemApp: false,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 100 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["microphone", "camera", "contacts"],
  },
  {
    id: uuidv4(),
    packageId: "com.google.android.gms",
    appName: "Google Play Services",
    version: "24.0.0",
    installerSource: "com.android.vending",
    category: "system",
    isSystemApp: true,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["location", "contacts", "calendar", "photos"],
  },
  {
    id: uuidv4(),
    packageId: "com.android.systemui",
    appName: "System UI",
    version: "14.0",
    installerSource: "android",
    category: "system",
    isSystemApp: true,
    scannedAt: Date.now(),
    firstSeen: Date.now() - 365 * 24 * 60 * 60 * 1000,
    lastSeen: Date.now(),
    permissions: ["microphone", "camera"],
  },
];

/**
 * Risk levels for permissions
 */
export const PERMISSION_RISK_LEVELS: Record<string, "critical" | "high" | "medium" | "low"> = {
  location: "critical",
  camera: "critical",
  microphone: "critical",
  photos: "high",
  contacts: "high",
  calendar: "medium",
  notifications: "low",
  files: "high",
  clipboard: "medium",
  calendar_read: "medium",
  calendar_write: "high",
};

/**
 * AppScanningService
 * Handles app scanning and permission retrieval
 */
export class AppScanningService {
  private scannedApps: Map<string, InstalledApp> = new Map();
  private isScanning: boolean = false;

  /**
   * Scan installed applications
   * Returns array of installed apps with mock data for development
   * On real devices, would use native modules
   *
   * @param onProgress Callback for progress updates (0-100)
   * @returns Array of installed apps
   */
  async scanInstalledApps(onProgress?: (progress: number) => void): Promise<InstalledApp[]> {
    if (this.isScanning) {
      throw new Error("Scan already in progress");
    }

    this.isScanning = true;
    this.scannedApps.clear();

    try {
      // Simulate scanning progress
      const totalApps = MOCK_APPS.length;
      for (let i = 0; i < MOCK_APPS.length; i++) {
        // Simulate network/native module delay
        await new Promise((resolve) => setTimeout(resolve, 50));

        const app = { ...MOCK_APPS[i] };
        this.scannedApps.set(app.packageId, app);

        const progress = Math.round(((i + 1) / totalApps) * 100);
        onProgress?.(progress);
      }

      return Array.from(this.scannedApps.values());
    } finally {
      this.isScanning = false;
    }
  }

  /**
   * Get app by package ID
   *
   * @param packageId Package ID to look up
   * @returns App or null if not found
   */
  getApp(packageId: string): InstalledApp | null {
    return this.scannedApps.get(packageId) || null;
  }

  /**
   * Get all scanned apps
   *
   * @returns Array of all scanned apps
   */
  getAllApps(): InstalledApp[] {
    return Array.from(this.scannedApps.values());
  }

  /**
   * Get app permissions
   *
   * @param packageId Package ID
   * @returns Array of permission identifiers
   */
  getAppPermissions(packageId: string): string[] {
    const app = this.scannedApps.get(packageId);
    return app?.permissions || [];
  }

  /**
   * Get permission risk level
   *
   * @param permissionId Permission identifier
   * @returns Risk level: critical, high, medium, low
   */
  getPermissionRiskLevel(
    permissionId: string
  ): "critical" | "high" | "medium" | "low" {
    return PERMISSION_RISK_LEVELS[permissionId] || "low";
  }

  /**
   * Categorize app by name heuristics
   *
   * @param app App to categorize
   * @returns Category string
   */
  categorizeApp(app: InstalledApp): string {
    if (app.isSystemApp) return "system";
    if (app.category) return app.category;

    const name = app.appName.toLowerCase();

    if (name.includes("facebook") || name.includes("twitter") || name.includes("instagram"))
      return "social";
    if (name.includes("gmail") || name.includes("mail") || name.includes("outlook"))
      return "productivity";
    if (name.includes("maps") || name.includes("navigation")) return "navigation";
    if (name.includes("spotify") || name.includes("music") || name.includes("video"))
      return "media";
    if (name.includes("bank") || name.includes("paypal") || name.includes("wallet"))
      return "finance";
    if (name.includes("health") || name.includes("fitbit") || name.includes("medical"))
      return "health";
    if (name.includes("game")) return "games";

    return "utilities";
  }

  /**
   * Filter dangerous permissions from an app
   *
   * @param appPermissions Array of permission IDs
   * @returns Array of dangerous permissions
   */
  getDangerousPermissions(appPermissions: string[]): string[] {
    return appPermissions.filter(
      (perm) =>
        this.getPermissionRiskLevel(perm) === "critical" ||
        this.getPermissionRiskLevel(perm) === "high"
    );
  }

  /**
   * Get scan status
   *
   * @returns True if scanning is in progress
   */
  isCurrentlyScanning(): boolean {
    return this.isScanning;
  }

  /**
   * Clear scanned apps cache
   */
  clearCache(): void {
    this.scannedApps.clear();
  }
}

// Singleton instance
let instance: AppScanningService | null = null;

/**
 * Get or create app scanning service
 *
 * @returns AppScanningService instance
 */
export function getAppScanningService(): AppScanningService {
  if (!instance) {
    instance = new AppScanningService();
  }
  return instance;
}

export const appScanningService = getAppScanningService();
