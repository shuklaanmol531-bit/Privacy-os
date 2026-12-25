/**
 * Database Service
 * Handles SQLite operations for local policy persistence
 * Uses prepared statements for SQL safety and type safety with TypeScript
 */

import { openDatabaseSync, SQLiteDatabase } from "expo-sqlite";
import { PrivacyPolicy, PolicyStatus, PolicyAction } from "@/types/policy";
import {
  initializeSchema,
  runMigrations,
  getDatabaseVersion,
  setDatabaseVersion,
  DB_VERSION,
} from "./schema";

const DATABASE_NAME = "privacyos.db";

/**
 * Activity log entry type
 */
export interface ActivityLogEntry {
  id: string;
  policyId: string | null;
  actionType:
    | "POLICY_CREATED"
    | "POLICY_UPDATED"
    | "POLICY_DELETED"
    | "VERIFICATION_STARTED"
    | "VERIFICATION_COMPLETED"
    | "VERIFICATION_FAILED"
    | "USER_ACTION_REQUIRED";
  description: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

/**
 * Database row types (as returned from SQLite)
 */
interface PolicyRow {
  id: string;
  natural_language_input: string;
  application_id: string;
  permission: string;
  action: string;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_timestamp: number;
  updated_timestamp: number;
}

interface ActivityLogRow {
  id: string;
  policy_id: string | null;
  action_type: string;
  description: string;
  metadata: string | null;
  created_at: string;
  created_timestamp: number;
}

/**
 * DatabaseService class
 * Manages all database operations with prepared statements and error handling
 */
export class DatabaseService {
  private db: SQLiteDatabase | null = null;
  private isInitialized: boolean = false;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize database connection and schema
   * Handles migrations if necessary
   * Safe to call multiple times (uses promise caching)
   *
   * @throws Error if database initialization fails
   */
  async initDatabase(): Promise<void> {
    // Return cached promise if initialization is in progress
    if (this.initPromise) {
      return this.initPromise;
    }

    if (this.isInitialized && this.db) {
      return;
    }

    this.initPromise = this._initDatabaseImpl();
    return this.initPromise;
  }

  private async _initDatabaseImpl(): Promise<void> {
    try {
      // Open database connection
      this.db = openDatabaseSync(DATABASE_NAME);

      if (!this.db) {
        throw new Error("Failed to open database");
      }

      // Initialize schema
      await initializeSchema(this.db);

      // Handle migrations
      const currentVersion = await getDatabaseVersion(this.db);
      if (currentVersion < DB_VERSION) {
        console.debug(
          `Migrating database from v${currentVersion} to v${DB_VERSION}`
        );
        await runMigrations(this.db, currentVersion, DB_VERSION);
        await setDatabaseVersion(this.db, DB_VERSION);
      }

      this.isInitialized = true;
      console.debug("Database initialized successfully");
    } catch (error) {
      this.db = null;
      this.isInitialized = false;
      throw new Error(
        `Database initialization failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Ensure database is initialized before operations
   * @throws Error if database is not initialized
   */
  private ensureInitialized(): SQLiteDatabase {
    if (!this.db || !this.isInitialized) {
      throw new Error(
        "Database not initialized. Call initDatabase() first."
      );
    }
    return this.db;
  }

  /**
   * Create a new policy
   * Uses prepared statement for SQL injection safety
   *
   * @param policy Policy object to create
   * @returns ID of created policy
   * @throws Error if creation fails
   */
  async createPolicy(policy: PrivacyPolicy): Promise<string> {
    const db = this.ensureInitialized();
    const now = new Date();
    const timestamp = now.getTime();

    try {
      await db.runAsync(
        `INSERT INTO policies (
          id,
          natural_language_input,
          application_id,
          permission,
          action,
          status,
          notes,
          created_at,
          updated_at,
          created_timestamp,
          updated_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          policy.id,
          policy.naturalLanguageInput,
          policy.applicationId,
          policy.permission,
          policy.action,
          policy.status,
          policy.notes || null,
          now.toISOString(),
          now.toISOString(),
          timestamp,
          timestamp,
        ]
      );

      // Log activity
      await this._logActivity(
        policy.id,
        "POLICY_CREATED",
        `Policy created for application ${policy.applicationId}`
      );

      return policy.id;
    } catch (error) {
      throw new Error(
        `Failed to create policy: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get all policies
   * Uses prepared statement with no SQL injection risk
   *
   * @returns Array of all policies
   * @throws Error if query fails
   */
  async getPolicies(): Promise<PrivacyPolicy[]> {
    const db = this.ensureInitialized();

    try {
      const rows = await db.getAllAsync<PolicyRow>(
        `SELECT * FROM policies ORDER BY created_timestamp DESC`
      );

      return rows.map((row) => this._rowToPolicy(row));
    } catch (error) {
      throw new Error(
        `Failed to retrieve policies: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get policy by ID
   * Uses prepared statement for safety
   *
   * @param id Policy ID
   * @returns Policy object or null if not found
   * @throws Error if query fails
   */
  async getPolicyById(id: string): Promise<PrivacyPolicy | null> {
    const db = this.ensureInitialized();

    try {
      const row = await db.getFirstAsync<PolicyRow>(
        `SELECT * FROM policies WHERE id = ?`,
        [id]
      );

      return row ? this._rowToPolicy(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to retrieve policy: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get policies by application ID
   * Uses prepared statement for safety
   *
   * @param applicationId Application ID
   * @returns Array of policies for this application
   * @throws Error if query fails
   */
  async getPoliciesByApplicationId(applicationId: string): Promise<PrivacyPolicy[]> {
    const db = this.ensureInitialized();

    try {
      const rows = await db.getAllAsync<PolicyRow>(
        `SELECT * FROM policies WHERE application_id = ? ORDER BY created_timestamp DESC`,
        [applicationId]
      );

      return rows.map((row) => this._rowToPolicy(row));
    } catch (error) {
      throw new Error(
        `Failed to retrieve policies for application: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get policies by status
   * Uses prepared statement for safety
   *
   * @param status Policy status to filter by
   * @returns Array of policies with given status
   * @throws Error if query fails
   */
  async getPoliciesByStatus(status: PolicyStatus): Promise<PrivacyPolicy[]> {
    const db = this.ensureInitialized();

    try {
      const rows = await db.getAllAsync<PolicyRow>(
        `SELECT * FROM policies WHERE status = ? ORDER BY created_timestamp DESC`,
        [status]
      );

      return rows.map((row) => this._rowToPolicy(row));
    } catch (error) {
      throw new Error(
        `Failed to retrieve policies by status: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Update a policy
   * Uses prepared statement for safety
   * Only updates provided fields (Partial update support)
   *
   * @param id Policy ID to update
   * @param updates Partial policy object with fields to update
   * @throws Error if update fails
   */
  async updatePolicy(
    id: string,
    updates: Partial<PrivacyPolicy>
  ): Promise<void> {
    const db = this.ensureInitialized();
    const now = new Date();
    const timestamp = now.getTime();

    try {
      // Build dynamic UPDATE statement
      const updateFields: string[] = [];
      const values: any[] = [];

      if (updates.naturalLanguageInput !== undefined) {
        updateFields.push("natural_language_input = ?");
        values.push(updates.naturalLanguageInput);
      }
      if (updates.permission !== undefined) {
        updateFields.push("permission = ?");
        values.push(updates.permission);
      }
      if (updates.action !== undefined) {
        updateFields.push("action = ?");
        values.push(updates.action);
      }
      if (updates.status !== undefined) {
        updateFields.push("status = ?");
        values.push(updates.status);
      }
      if (updates.notes !== undefined) {
        updateFields.push("notes = ?");
        values.push(updates.notes);
      }

      // Always update the timestamp
      updateFields.push("updated_at = ?");
      values.push(now.toISOString());
      updateFields.push("updated_timestamp = ?");
      values.push(timestamp);

      if (updateFields.length === 2) {
        // Only timestamp fields, nothing to update
        return;
      }

      values.push(id); // For WHERE clause

      await db.runAsync(
        `UPDATE policies SET ${updateFields.join(", ")} WHERE id = ?`,
        values
      );

      // Log activity
      await this._logActivity(
        id,
        "POLICY_UPDATED",
        `Policy updated with new values`
      );
    } catch (error) {
      throw new Error(
        `Failed to update policy: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete a policy
   * Uses prepared statement for safety
   *
   * @param id Policy ID to delete
   * @throws Error if deletion fails
   */
  async deletePolicy(id: string): Promise<void> {
    const db = this.ensureInitialized();

    try {
      await db.runAsync(`DELETE FROM policies WHERE id = ?`, [id]);

      // Log activity
      await this._logActivity(null, "POLICY_DELETED", `Policy deleted: ${id}`);
    } catch (error) {
      throw new Error(
        `Failed to delete policy: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear all policies
   * WARNING: This operation cannot be undone
   *
   * @throws Error if operation fails
   */
  async clearAllPolicies(): Promise<void> {
    const db = this.ensureInitialized();

    try {
      // Count policies before deletion for logging
      const countResult = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM policies`
      );
      const count = countResult?.count ?? 0;

      // Delete all policies
      await db.runAsync(`DELETE FROM policies`);

      // Log activity
      await this._logActivity(
        null,
        "POLICY_DELETED",
        `Cleared all policies (${count} policies deleted)`
      );
    } catch (error) {
      throw new Error(
        `Failed to clear policies: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Save activity log entry
   * Uses prepared statement for safety
   *
   * @param entry Activity log entry
   * @throws Error if save fails
   */
  async saveActivityLog(entry: ActivityLogEntry): Promise<void> {
    const db = this.ensureInitialized();
    const timestamp = entry.createdAt.getTime();

    try {
      await db.runAsync(
        `INSERT INTO activity_logs (
          id,
          policy_id,
          action_type,
          description,
          metadata,
          created_at,
          created_timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.id,
          entry.policyId || null,
          entry.actionType,
          entry.description,
          entry.metadata ? JSON.stringify(entry.metadata) : null,
          entry.createdAt.toISOString(),
          timestamp,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to save activity log: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get activity logs with optional filtering
   * Uses prepared statement for safety
   *
   * @param policyId Optional policy ID to filter by
   * @param limit Maximum number of entries to return
   * @param offset Number of entries to skip
   * @returns Array of activity log entries
   * @throws Error if query fails
   */
  async getActivityLogs(
    policyId?: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<ActivityLogEntry[]> {
    const db = this.ensureInitialized();

    try {
      let query = `SELECT * FROM activity_logs`;
      const params: any[] = [];

      if (policyId) {
        query += ` WHERE policy_id = ?`;
        params.push(policyId);
      }

      query += ` ORDER BY created_timestamp DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const rows = await db.getAllAsync<ActivityLogRow>(query, params);

      return rows.map((row) => ({
        id: row.id,
        policyId: row.policy_id,
        actionType: row.action_type as ActivityLogEntry["actionType"],
        description: row.description,
        metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
        createdAt: new Date(row.created_at),
      }));
    } catch (error) {
      throw new Error(
        `Failed to retrieve activity logs: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get database statistics
   * Returns counts of policies and activity logs
   *
   * @returns Object with database statistics
   * @throws Error if query fails
   */
  async getStatistics(): Promise<{
    totalPolicies: number;
    policiesByStatus: Record<PolicyStatus, number>;
    totalActivityLogs: number;
  }> {
    const db = this.ensureInitialized();

    try {
      const totalPolicies = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM policies`
      );

      const policyStatuses = await db.getAllAsync<{
        status: string;
        count: number;
      }>(
        `SELECT status, COUNT(*) as count FROM policies GROUP BY status`
      );

      const totalActivityLogs = await db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM activity_logs`
      );

      const policiesByStatus: Record<PolicyStatus, number> = {
        [PolicyStatus.VERIFIED]: 0,
        [PolicyStatus.NEEDS_USER_ACTION]: 0,
        [PolicyStatus.PENDING_VERIFICATION]: 0,
        [PolicyStatus.UNSUPPORTED]: 0,
        [PolicyStatus.FAILED]: 0,
      };

      policyStatuses.forEach((row) => {
        policiesByStatus[row.status as PolicyStatus] = row.count;
      });

      return {
        totalPolicies: totalPolicies?.count ?? 0,
        policiesByStatus,
        totalActivityLogs: totalActivityLogs?.count ?? 0,
      };
    } catch (error) {
      throw new Error(
        `Failed to retrieve statistics: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Close database connection
   * Should be called on app shutdown
   */
  async closeDatabase(): Promise<void> {
    if (this.db) {
      try {
        await this.db.closeAsync();
        this.db = null;
        this.isInitialized = false;
        console.debug("Database closed successfully");
      } catch (error) {
        console.error("Failed to close database:", error);
      }
    }
  }

  /**
   * Convert database row to PrivacyPolicy object
   * Type-safe conversion with proper date handling
   *
   * @param row Database row
   * @returns PrivacyPolicy object
   */
  private _rowToPolicy(row: PolicyRow): PrivacyPolicy {
    return {
      id: row.id,
      naturalLanguageInput: row.natural_language_input,
      applicationId: row.application_id,
      permission: row.permission,
      action: row.action as PolicyAction,
      status: row.status as PolicyStatus,
      notes: row.notes || undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  /**
   * Log an activity entry (internal helper)
   * Uses a simple UUID generation and handles errors gracefully
   *
   * @param policyId Optional policy ID
   * @param actionType Type of action
   * @param description Description of the action
   */
  private async _logActivity(
    policyId: string | null,
    actionType: ActivityLogEntry["actionType"],
    description: string
  ): Promise<void> {
    try {
      const id = this._generateId();
      await this.saveActivityLog({
        id,
        policyId,
        actionType,
        description,
        createdAt: new Date(),
      });
    } catch (error) {
      // Log but don't throw - activity logging shouldn't break main operations
      console.warn("Failed to log activity:", error);
    }
  }

  /**
   * Generate a unique ID using timestamp + random string
   * Simple but reliable for local database
   *
   * @returns Generated ID
   */
  private _generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Singleton instance of DatabaseService
 */
let databaseInstance: DatabaseService | null = null;

/**
 * Get or create the database service singleton
 *
 * @returns DatabaseService instance
 */
export function getDatabaseService(): DatabaseService {
  if (!databaseInstance) {
    databaseInstance = new DatabaseService();
  }
  return databaseInstance;
}

/**
 * Export singleton for convenience
 */
export const databaseService = getDatabaseService();
