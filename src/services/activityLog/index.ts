/**
 * Activity Log Service
 * Logs and queries permission access events
 */

import { ActivityLog, ActivityContext } from "@/types";
import { ActivityLogDao, ActivityFilters } from "@/services/database/activityLogDao";

/**
 * Activity Log Service
 */
export class ActivityLogService {
  constructor(private activityLogDao: ActivityLogDao) {}

  /**
   * Log a permission access event
   */
  async logPermissionAccess(
    appId: string,
    permissionId: string,
    actionTaken: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN",
    context?: ActivityContext,
    policyId?: string
  ): Promise<void> {
    try {
      const id = this._generateId();
      
      await this.activityLogDao.logPermissionAccess({
        id,
        appId,
        permissionId,
        actionTaken,
        timestamp: Date.now(),
        context,
        policyId,
      });
    } catch (error) {
      throw new Error(
        `Failed to log permission access: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get activity logs with filters
   */
  async getActivityLogs(filters: ActivityFilters) {
    try {
      return await this.activityLogDao.getActivityLogs(filters);
    } catch (error) {
      throw new Error(
        `Failed to get activity logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Export logs to CSV
   */
  async exportLogsAsCSV(filters?: ActivityFilters): Promise<string> {
    try {
      return await this.activityLogDao.exportLogs("csv", filters);
    } catch (error) {
      throw new Error(
        `Failed to export logs as CSV: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Export logs to JSON
   */
  async exportLogsAsJSON(filters?: ActivityFilters): Promise<string> {
    try {
      return await this.activityLogDao.exportLogs("json", filters);
    } catch (error) {
      throw new Error(
        `Failed to export logs as JSON: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clean up old logs
   */
  async cleanupOldLogs(retentionDays: number = 30): Promise<number> {
    try {
      return await this.activityLogDao.cleanupOldLogs(retentionDays);
    } catch (error) {
      throw new Error(
        `Failed to cleanup old logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get activity statistics
   */
  async getStatistics() {
    try {
      const logs = await this.activityLogDao.getActivityLogs({ limit: 10000 });

      const stats = {
        totalLogs: logs.length,
        grantedCount: 0,
        deniedCount: 0,
        promptedCount: 0,
        overriddenCount: 0,
        uniqueApps: new Set<string>(),
        uniquePermissions: new Set<string>(),
      };

      logs.forEach((log) => {
        if (log.actionTaken === "GRANTED") stats.grantedCount++;
        else if (log.actionTaken === "DENIED") stats.deniedCount++;
        else if (log.actionTaken === "PROMPTED") stats.promptedCount++;
        else if (log.actionTaken === "OVERRIDDEN") stats.overriddenCount++;

        if (log.appId) stats.uniqueApps.add(log.appId);
        if (log.permissionId) stats.uniquePermissions.add(log.permissionId);
      });

      return {
        ...stats,
        uniqueAppsCount: stats.uniqueApps.size,
        uniquePermissionsCount: stats.uniquePermissions.size,
      };
    } catch (error) {
      console.error("Failed to get activity statistics:", error);
      return null;
    }
  }

  /**
   * Generate unique ID
   */
  private _generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Singleton instance
let instance: ActivityLogService | null = null;

export function getActivityLogService(): ActivityLogService {
  if (!instance) {
    // Initialize with DAO - this will be injected properly later
    const dao = new ActivityLogDao();
    instance = new ActivityLogService(dao);
  }
  return instance;
}

export const activityLogService = new ActivityLogService(new ActivityLogDao());
