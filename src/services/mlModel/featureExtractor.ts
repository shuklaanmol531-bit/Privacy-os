/**
 * Feature Extractor
 * Converts permission access data into normalized feature vectors for ML model
 */

import { FeatureVector, ActivityLog, InstalledApp } from "@/types";

export class FeatureExtractor {
  /**
   * Extract features from a permission request
   */
  static extractFeatures(
    app: InstalledApp,
    permission: string,
    activityLogs: ActivityLog[],
    appStats: { totalInstalledApps: number }
  ): FeatureVector {
    const features: FeatureVector = {};

    // 1. App category (one-hot encoded approximation with numeric)
    features.appCategory = this._categoryToNumber(app.category || "tools");

    // 2. Total permissions requested by app
    features.permissionsRequested = app.permissions?.length ?? 0;

    // 3. Publisher hash (simplified)
    features.publisherId = this._hashString(app.packageId);

    // 4. Permission category
    features.permissionCategory = this._permissionCategoryToNumber(permission);

    // 5. User allow ratio for this permission type
    const permissionHistory = activityLogs.filter((log) =>
      log.permission?.includes(permission)
    );
    if (permissionHistory.length > 0) {
      const allowCount = permissionHistory.filter(
        (log) => log.actionTaken === "GRANTED"
      ).length;
      features.userAllowRatio = allowCount / permissionHistory.length;
    } else {
      features.userAllowRatio = 0.5; // Neutral default
    }

    // 6. Previous decision count for this app
    const appHistory = activityLogs.filter((log) => log.appId === app.id);
    features.previousDecisionsCount = appHistory.length;

    // 7. Time of day (cyclical encoding approximation)
    const hour = new Date().getHours();
    features.timeOfDay = hour / 24; // Normalize to 0-1

    // 8. Is on Wi-Fi (placeholder)
    features.isOnWifi = false; // Would be populated from device state

    // 9. App install age in days
    const installAgeMs = Date.now() - app.firstSeen;
    features.appInstallAgeDays = Math.floor(installAgeMs / (24 * 60 * 60 * 1000));

    // 10. Battery percentage (placeholder)
    features.batteryPercentage = 80;

    // 11. Is system app
    features.isSystemApp = app.isSystemApp ? 1 : 0;

    // 12. Is dangerous permission
    features.isDangerousPermission = this._isDangerousPermission(permission) ? 1 : 0;

    // Normalize numeric features to 0-1 range
    features.permissionsRequested = Math.min(features.permissionsRequested / 50, 1);
    features.previousDecisionsCount = Math.min(
      features.previousDecisionsCount / 100,
      1
    );
    features.appInstallAgeDays = Math.min(features.appInstallAgeDays / 365, 1);
    features.batteryPercentage = features.batteryPercentage / 100;

    return features;
  }

  /**
   * Convert app category to numeric feature
   */
  private static _categoryToNumber(category: string): number {
    const categoryMap: Record<string, number> = {
      social: 0.1,
      productivity: 0.2,
      games: 0.3,
      system: 0.4,
      utilities: 0.5,
      health: 0.6,
      finance: 0.7,
      messaging: 0.8,
      media: 0.9,
      tools: 1.0,
    };

    return categoryMap[category.toLowerCase()] || 1.0;
  }

  /**
   * Convert permission category to numeric feature
   */
  private static _permissionCategoryToNumber(permission: string): number {
    const categoryMap: Record<string, number> = {
      location: 0.1,
      camera: 0.2,
      microphone: 0.3,
      contacts: 0.4,
      calendar: 0.5,
      storage: 0.6,
      photos: 0.7,
      clipboard: 0.8,
      notifications: 0.9,
      phone: 1.0,
    };

    // Find matching category
    for (const [key, value] of Object.entries(categoryMap)) {
      if (permission.toLowerCase().includes(key)) {
        return value;
      }
    }

    return 0.5; // Default
  }

  /**
   * Check if permission is dangerous
   */
  private static _isDangerousPermission(permission: string): boolean {
    const dangerousPermissions = [
      "location",
      "camera",
      "microphone",
      "contacts",
      "calendar",
      "storage",
      "photos",
      "phone",
    ];

    return dangerousPermissions.some((p) =>
      permission.toLowerCase().includes(p)
    );
  }

  /**
   * Simple hash function for string
   */
  private static _hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    // Normalize to 0-1
    return (Math.abs(hash) % 100) / 100;
  }
}
