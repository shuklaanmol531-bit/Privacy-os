/**
 * App DAO (Data Access Object)
 * Handles all database operations for installed applications
 */

import { SQLiteDatabase } from "expo-sqlite";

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
}

interface AppRow {
  id: string;
  package_id: string;
  app_name: string;
  icon: string | null;
  version: string | null;
  installer_source: string | null;
  category: string | null;
  is_system_app: boolean;
  scanned_at: number;
  first_seen: number;
  last_seen: number;
}

/**
 * AppDao class for app-related database operations
 */
export class AppDao {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Create or update an app record
   */
  async upsertApp(app: InstalledApp): Promise<void> {
    const now = Date.now();

    try {
      await this.db.runAsync(
        `INSERT INTO apps (
          id, package_id, app_name, icon, version, installer_source,
          category, is_system_app, scanned_at, first_seen, last_seen
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(package_id) DO UPDATE SET
          app_name = excluded.app_name,
          icon = excluded.icon,
          version = excluded.version,
          installer_source = excluded.installer_source,
          category = excluded.category,
          is_system_app = excluded.is_system_app,
          scanned_at = excluded.scanned_at,
          last_seen = excluded.last_seen`,
        [
          app.id,
          app.packageId,
          app.appName,
          app.icon || null,
          app.version || null,
          app.installerSource || null,
          app.category || null,
          app.isSystemApp ? 1 : 0,
          app.scannedAt,
          app.firstSeen || now,
          app.lastSeen || now,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to upsert app: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get all apps
   */
  async getAllApps(): Promise<InstalledApp[]> {
    try {
      const rows = await this.db.getAllAsync<AppRow>(
        `SELECT * FROM apps ORDER BY app_name ASC`
      );
      return rows.map((row) => this._rowToApp(row));
    } catch (error) {
      throw new Error(
        `Failed to get all apps: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get app by ID
   */
  async getAppById(id: string): Promise<InstalledApp | null> {
    try {
      const row = await this.db.getFirstAsync<AppRow>(
        `SELECT * FROM apps WHERE id = ?`,
        [id]
      );
      return row ? this._rowToApp(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to get app by ID: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get app by package ID
   */
  async getAppByPackageId(packageId: string): Promise<InstalledApp | null> {
    try {
      const row = await this.db.getFirstAsync<AppRow>(
        `SELECT * FROM apps WHERE package_id = ?`,
        [packageId]
      );
      return row ? this._rowToApp(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to get app by package ID: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get apps by category
   */
  async getAppsByCategory(category: string): Promise<InstalledApp[]> {
    try {
      const rows = await this.db.getAllAsync<AppRow>(
        `SELECT * FROM apps WHERE category = ? ORDER BY app_name ASC`,
        [category]
      );
      return rows.map((row) => this._rowToApp(row));
    } catch (error) {
      throw new Error(
        `Failed to get apps by category: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Search apps by name
   */
  async searchApps(query: string): Promise<InstalledApp[]> {
    try {
      const rows = await this.db.getAllAsync<AppRow>(
        `SELECT * FROM apps WHERE app_name LIKE ? OR package_id LIKE ? ORDER BY app_name ASC`,
        [`%${query}%`, `%${query}%`]
      );
      return rows.map((row) => this._rowToApp(row));
    } catch (error) {
      throw new Error(
        `Failed to search apps: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete app
   */
  async deleteApp(id: string): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM apps WHERE id = ?`, [id]);
    } catch (error) {
      throw new Error(
        `Failed to delete app: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear all apps
   */
  async clearAllApps(): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM apps`);
    } catch (error) {
      throw new Error(
        `Failed to clear all apps: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get app count
   */
  async getAppCount(): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM apps`
      );
      return result?.count ?? 0;
    } catch (error) {
      throw new Error(
        `Failed to get app count: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Convert database row to InstalledApp
   */
  private _rowToApp(row: AppRow): InstalledApp {
    return {
      id: row.id,
      packageId: row.package_id,
      appName: row.app_name,
      icon: row.icon,
      version: row.version || undefined,
      installerSource: row.installer_source || undefined,
      category: row.category || undefined,
      isSystemApp: (row.is_system_app as unknown as number) === 1,
      scannedAt: row.scanned_at,
      firstSeen: row.first_seen,
      lastSeen: row.last_seen,
    };
  }
}
