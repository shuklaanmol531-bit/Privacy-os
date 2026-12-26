/**
 * Activity Log DAO (Data Access Object)
 * Handles all database operations for activity logs
 */

import { SQLiteDatabase } from "expo-sqlite";

export interface ActivityLogEntry {
  id: string;
  appId?: string;
  permissionId?: string;
  actionTaken?: string;
  timestamp: number;
  context?: Record<string, any>;
  policyId?: string;
}

interface ActivityLogRow {
  id: string;
  app_id: string | null;
  permission_id: string | null;
  action_taken: string | null;
  timestamp: number;
  context: string | null;
  policy_id: string | null;
}

export interface ActivityFilters {
  appId?: string;
  permissionId?: string;
  actionTaken?: string;
  startTime?: number;
  endTime?: number;
  limit?: number;
  offset?: number;
}

/**
 * ActivityLogDao class for activity log operations
 */
export class ActivityLogDao {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Log a permission access event
   */
  async logPermissionAccess(entry: ActivityLogEntry): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT INTO activity_logs (
          id, app_id, permission_id, action_taken, timestamp,
          context, policy_id, action_type, description, created_at, created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.id,
          entry.appId || null,
          entry.permissionId || null,
          entry.actionTaken || null,
          entry.timestamp,
          entry.context ? JSON.stringify(entry.context) : null,
          entry.policyId || null,
          entry.actionTaken || "PERMISSION_ACCESS",
          `Permission access: ${entry.actionTaken || "logged"}`,
          new Date().toISOString(),
          Date.now(),
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to log permission access: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Query activity logs with filters
   */
  async getActivityLogs(filters: ActivityFilters): Promise<ActivityLogEntry[]> {
    try {
      let query = `SELECT * FROM activity_logs WHERE 1=1`;
      const params: any[] = [];

      if (filters.appId) {
        query += ` AND app_id = ?`;
        params.push(filters.appId);
      }

      if (filters.permissionId) {
        query += ` AND permission_id = ?`;
        params.push(filters.permissionId);
      }

      if (filters.actionTaken) {
        query += ` AND action_taken = ?`;
        params.push(filters.actionTaken);
      }

      if (filters.startTime) {
        query += ` AND timestamp >= ?`;
        params.push(filters.startTime);
      }

      if (filters.endTime) {
        query += ` AND timestamp <= ?`;
        params.push(filters.endTime);
      }

      query += ` ORDER BY timestamp DESC`;

      if (filters.limit) {
        query += ` LIMIT ?`;
        params.push(filters.limit);
      }

      if (filters.offset) {
        query += ` OFFSET ?`;
        params.push(filters.offset);
      }

      const rows = await this.db.getAllAsync<ActivityLogRow>(query, params);
      return rows.map((row) => this._rowToActivityLog(row));
    } catch (error) {
      throw new Error(
        `Failed to get activity logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Export logs to a structured format
   */
  async exportLogs(
    format: "csv" | "json",
    filters?: ActivityFilters
  ): Promise<string> {
    try {
      const logs = await this.getActivityLogs({
        ...filters,
        limit: 100000, // High limit for export
      });

      if (format === "json") {
        return JSON.stringify(logs, null, 2);
      } else if (format === "csv") {
        return this._logsToCSV(logs);
      }

      throw new Error("Unsupported export format");
    } catch (error) {
      throw new Error(
        `Failed to export logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clean up old logs (retention policy)
   */
  async cleanupOldLogs(retentionDays: number): Promise<number> {
    try {
      const cutoffTime = Date.now() - retentionDays * 24 * 60 * 60 * 1000;

      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM activity_logs WHERE timestamp < ?`,
        [cutoffTime]
      );
      const count = result?.count ?? 0;

      await this.db.runAsync(
        `DELETE FROM activity_logs WHERE timestamp < ?`,
        [cutoffTime]
      );

      return count;
    } catch (error) {
      throw new Error(
        `Failed to cleanup old logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get total activity log count
   */
  async getLogCount(): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM activity_logs`
      );
      return result?.count ?? 0;
    } catch (error) {
      throw new Error(
        `Failed to get log count: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear all activity logs
   */
  async clearAllLogs(): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM activity_logs`);
    } catch (error) {
      throw new Error(
        `Failed to clear all logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Convert activity log row to ActivityLogEntry
   */
  private _rowToActivityLog(row: ActivityLogRow): ActivityLogEntry {
    return {
      id: row.id,
      appId: row.app_id || undefined,
      permissionId: row.permission_id || undefined,
      actionTaken: row.action_taken || undefined,
      timestamp: row.timestamp,
      context: row.context ? JSON.parse(row.context) : undefined,
      policyId: row.policy_id || undefined,
    };
  }

  /**
   * Convert activity logs to CSV format
   */
  private _logsToCSV(logs: ActivityLogEntry[]): string {
    const headers = [
      "ID",
      "App ID",
      "Permission ID",
      "Action",
      "Timestamp",
      "Date",
      "Context",
    ];
    const rows = logs.map((log) => [
      log.id,
      log.appId || "",
      log.permissionId || "",
      log.actionTaken || "",
      log.timestamp,
      new Date(log.timestamp).toISOString(),
      log.context ? JSON.stringify(log.context) : "",
    ]);

    const headerLine = headers.join(",");
    const dataLines = rows.map((row) =>
      row
        .map((cell) => {
          if (typeof cell === "string" && (cell.includes(",") || cell.includes('"'))) {
            return `"${cell.replace(/"/g, '""')}"`;
          }
          return cell;
        })
        .join(",")
    );

    return [headerLine, ...dataLines].join("\n");
  }
}
