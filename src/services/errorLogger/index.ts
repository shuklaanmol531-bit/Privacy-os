/**
 * Error Logger Service
 * Logs errors to SQLite for debugging and monitoring
 */

import { SQLiteDatabase } from "expo-sqlite";

export interface AppError {
  id: string;
  message: string;
  stack?: string;
  context?: Record<string, any>;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: number;
}

interface ErrorLogRow {
  id: string;
  message: string;
  stack: string | null;
  context: string | null;
  severity: string;
  timestamp: number;
}

/**
 * ErrorLoggerService class
 */
export class ErrorLoggerService {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Log an error
   */
  async logError(error: AppError): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT INTO error_logs (
          id, message, stack, context, severity, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          error.id,
          error.message,
          error.stack || null,
          error.context ? JSON.stringify(error.context) : null,
          error.severity,
          error.timestamp,
        ]
      );
    } catch (dbError) {
      console.error("Failed to log error to database:", dbError);
    }
  }

  /**
   * Get recent errors
   */
  async getRecentErrors(limit: number = 100): Promise<AppError[]> {
    try {
      const rows = await this.db.getAllAsync<ErrorLogRow>(
        `SELECT * FROM error_logs ORDER BY timestamp DESC LIMIT ?`,
        [limit]
      );
      return rows.map((row) => this._rowToError(row));
    } catch (error) {
      console.error("Failed to get recent errors:", error);
      return [];
    }
  }

  /**
   * Get errors by severity
   */
  async getErrorsBySeverity(
    severity: string,
    limit: number = 100
  ): Promise<AppError[]> {
    try {
      const rows = await this.db.getAllAsync<ErrorLogRow>(
        `SELECT * FROM error_logs WHERE severity = ? ORDER BY timestamp DESC LIMIT ?`,
        [severity, limit]
      );
      return rows.map((row) => this._rowToError(row));
    } catch (error) {
      console.error("Failed to get errors by severity:", error);
      return [];
    }
  }

  /**
   * Export error logs
   */
  async exportErrorLogs(format: "csv" | "json"): Promise<string> {
    try {
      const errors = await this.getRecentErrors(100000);

      if (format === "json") {
        return JSON.stringify(errors, null, 2);
      } else if (format === "csv") {
        return this._errorsToCSV(errors);
      }

      throw new Error("Unsupported export format");
    } catch (error) {
      console.error("Failed to export error logs:", error);
      return "";
    }
  }

  /**
   * Clear old error logs (retention: 7 days)
   */
  async cleanupOldErrors(retentionDays: number = 7): Promise<number> {
    try {
      const cutoffTime = Date.now() - retentionDays * 24 * 60 * 60 * 1000;

      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM error_logs WHERE timestamp < ?`,
        [cutoffTime]
      );
      const count = result?.count ?? 0;

      await this.db.runAsync(
        `DELETE FROM error_logs WHERE timestamp < ?`,
        [cutoffTime]
      );

      return count;
    } catch (error) {
      console.error("Failed to cleanup old errors:", error);
      return 0;
    }
  }

  /**
   * Get error count
   */
  async getErrorCount(): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM error_logs`
      );
      return result?.count ?? 0;
    } catch (error) {
      console.error("Failed to get error count:", error);
      return 0;
    }
  }

  /**
   * Clear all errors
   */
  async clearAllErrors(): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM error_logs`);
    } catch (error) {
      console.error("Failed to clear errors:", error);
    }
  }

  /**
   * Convert error row to AppError
   */
  private _rowToError(row: ErrorLogRow): AppError {
    return {
      id: row.id,
      message: row.message,
      stack: row.stack || undefined,
      context: row.context ? JSON.parse(row.context) : undefined,
      severity: row.severity as "low" | "medium" | "high" | "critical",
      timestamp: row.timestamp,
    };
  }

  /**
   * Convert errors to CSV format
   */
  private _errorsToCSV(errors: AppError[]): string {
    const headers = ["ID", "Message", "Severity", "Timestamp", "Date", "Stack", "Context"];
    const rows = errors.map((error) => [
      error.id,
      error.message,
      error.severity,
      error.timestamp,
      new Date(error.timestamp).toISOString(),
      error.stack || "",
      error.context ? JSON.stringify(error.context) : "",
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
