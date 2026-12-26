/**
 * ActivityLogService
 * Logs and retrieves permission access activities
 */

import { ActivityLog, ActivityContext } from "@/types/activity";
import { databaseService, ActivityLogEntry } from "./database/db";

/**
 * Simple ID generator
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * ActivityLogService
 * Manages permission access logging and reporting
 */
export class ActivityLogService {
  /**
   * Log a permission access event
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   * @param action Action taken: GRANTED, DENIED, PROMPTED, OVERRIDDEN
   * @param context Optional context metadata
   * @param policyId Optional related policy ID
   * @returns Activity log ID
   */
  async logAccess(
    appId: string | undefined,
    permissionId: string | undefined,
    action: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN",
    context?: ActivityContext,
    policyId?: string
  ): Promise<string> {
    const id = generateId();

    // Convert ActivityLog to ActivityLogEntry for database
    const entry: ActivityLogEntry = {
      id,
      policyId: policyId || null,
      actionType: this._actionToActionType(action),
      description: `Permission ${action} for ${permissionId} on ${appId}`,
      metadata: {
        appId,
        permissionId,
        action,
        context,
      },
      createdAt: new Date(),
    };

    await databaseService.saveActivityLog(entry);

    return id;
  }

  /**
   * Get activity logs with optional filtering
   *
   * @param filters Filter options
   * @returns Array of activity logs
   */
  async getActivityLogs(filters?: {
    appId?: string;
    permissionId?: string;
    policyId?: string;
    actionTaken?: string;
    startTime?: number;
    endTime?: number;
    limit?: number;
    offset?: number;
  }): Promise<
    (ActivityLog & {
      policyId?: string | null;
    })[]
  > {
    const limit = filters?.limit || 100;
    const offset = filters?.offset || 0;

    const entries = await databaseService.getActivityLogs(
      filters?.policyId,
      limit,
      offset
    );

    return entries
      .map((entry) => {
        const metadata = entry.metadata || {};
        return {
          id: entry.id,
          appId: metadata.appId,
          permissionId: metadata.permissionId,
          actionTaken: metadata.action || entry.actionType,
          timestamp: entry.createdAt.getTime(),
          context: metadata.context,
          policyId: entry.policyId,
        };
      })
      .filter((log) => {
        // Apply additional filters if needed
        if (
          filters?.startTime &&
          log.timestamp < filters.startTime
        ) {
          return false;
        }
        if (
          filters?.endTime &&
          log.timestamp > filters.endTime
        ) {
          return false;
        }
        if (
          filters?.appId &&
          log.appId !== filters.appId
        ) {
          return false;
        }
        if (
          filters?.permissionId &&
          log.permissionId !== filters.permissionId
        ) {
          return false;
        }
        return true;
      });
  }

  /**
   * Get activity logs for a specific permission
   *
   * @param permissionId Permission ID
   * @param limit Maximum entries to return
   * @returns Array of activity logs
   */
  async getActivityLogsForPermission(
    permissionId: string,
    limit: number = 100
  ): Promise<ActivityLog[]> {
    return this.getActivityLogs({
      permissionId,
      limit,
    });
  }

  /**
   * Get activity logs for a specific app
   *
   * @param appId Application ID
   * @param limit Maximum entries to return
   * @returns Array of activity logs
   */
  async getActivityLogsForApp(
    appId: string,
    limit: number = 100
  ): Promise<ActivityLog[]> {
    return this.getActivityLogs({
      appId,
      limit,
    });
  }

  /**
   * Get activity summary for a permission
   * Returns aggregated stats about permission usage
   *
   * @param permissionId Permission ID
   * @returns Summary object
   */
  async getPermissionSummary(
    permissionId: string
  ): Promise<{
    totalAccesses: number;
    grantedCount: number;
    deniedCount: number;
    promptedCount: number;
    lastAccess: number | null;
  }> {
    const logs = await this.getActivityLogsForPermission(permissionId, 10000);

    return {
      totalAccesses: logs.length,
      grantedCount: logs.filter((l) => l.actionTaken === "GRANTED").length,
      deniedCount: logs.filter((l) => l.actionTaken === "DENIED").length,
      promptedCount: logs.filter((l) => l.actionTaken === "PROMPTED").length,
      lastAccess:
        logs.length > 0
          ? Math.max(...logs.map((l) => l.timestamp))
          : null,
    };
  }

  /**
   * Export activity logs in specified format
   *
   * @param format Export format: csv or json
   * @param filters Optional filter options
   * @returns Formatted string
   */
  async exportLogs(
    format: "csv" | "json",
    filters?: Parameters<typeof this.getActivityLogs>[0]
  ): Promise<string> {
    const logs = await this.getActivityLogs(filters);

    if (format === "json") {
      return JSON.stringify(logs, null, 2);
    } else if (format === "csv") {
      return this._convertToCsv(logs);
    }

    throw new Error("Unsupported export format");
  }

  /**
   * Clear old activity logs
   * Keeps logs newer than the specified time
   *
   * @param keepAfterTimestamp Timestamp to keep logs after
   */
  async clearOldLogs(keepAfterTimestamp: number): Promise<void> {
    // This would need a database method to implement
    // For now, it's a placeholder for future implementation
    console.debug(`Clearing logs before ${new Date(keepAfterTimestamp).toISOString()}`);
  }

  /**
   * Convert activity logs to CSV format
   * @private
   */
  private _convertToCsv(
    logs: Array<
      ActivityLog & {
        policyId?: string | null;
      }
    >
  ): string {
    const headers = [
      "ID",
      "App ID",
      "Permission ID",
      "Action Taken",
      "Timestamp",
      "Policy ID",
    ];
    const rows = logs.map((log) => [
      log.id,
      log.appId || "",
      log.permissionId || "",
      log.actionTaken,
      new Date(log.timestamp).toISOString(),
      log.policyId || "",
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    return csv;
  }

  /**
   * Convert action to activity log action type
   * @private
   */
  private _actionToActionType(
    action: "GRANTED" | "DENIED" | "PROMPTED" | "OVERRIDDEN"
  ): ActivityLogEntry["actionType"] {
    switch (action) {
      case "GRANTED":
        return "VERIFICATION_COMPLETED";
      case "DENIED":
        return "VERIFICATION_FAILED";
      case "PROMPTED":
        return "USER_ACTION_REQUIRED";
      case "OVERRIDDEN":
        return "POLICY_UPDATED";
      default:
        return "VERIFICATION_COMPLETED";
    }
  }
}

// Singleton instance
let instance: ActivityLogService | null = null;

/**
 * Get or create activity log service
 *
 * @returns ActivityLogService instance
 */
export function getActivityLogService(): ActivityLogService {
  if (!instance) {
    instance = new ActivityLogService();
  }
  return instance;
}

export const activityLogService = getActivityLogService();
