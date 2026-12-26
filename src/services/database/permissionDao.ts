/**
 * Permission DAO (Data Access Object)
 * Handles all database operations for permissions
 */

import { SQLiteDatabase } from "expo-sqlite";

export interface Permission {
  id: string;
  permissionName: string;
  permissionCategory: string;
  isDangerous: boolean;
  description?: string;
  platform?: string;
}

export interface AppPermission {
  id: string;
  appId: string;
  permissionId: string;
  isGranted?: boolean;
  requestedAt: number;
}

interface PermissionRow {
  id: string;
  permission_name: string;
  permission_category: string;
  is_dangerous: boolean;
  description: string | null;
  platform: string | null;
}

interface AppPermissionRow {
  id: string;
  app_id: string;
  permission_id: string;
  is_granted: boolean | null;
  requested_at: number;
}

/**
 * PermissionDao class for permission-related database operations
 */
export class PermissionDao {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Create a permission
   */
  async createPermission(permission: Permission): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT INTO permissions (
          id, permission_name, permission_category, is_dangerous,
          description, platform
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          permission.id,
          permission.permissionName,
          permission.permissionCategory,
          permission.isDangerous ? 1 : 0,
          permission.description || null,
          permission.platform || null,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to create permission: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get all permissions
   */
  async getAllPermissions(): Promise<Permission[]> {
    try {
      const rows = await this.db.getAllAsync<PermissionRow>(
        `SELECT * FROM permissions ORDER BY permission_category ASC, permission_name ASC`
      );
      return rows.map((row) => this._rowToPermission(row));
    } catch (error) {
      throw new Error(
        `Failed to get all permissions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get permission by ID
   */
  async getPermissionById(id: string): Promise<Permission | null> {
    try {
      const row = await this.db.getFirstAsync<PermissionRow>(
        `SELECT * FROM permissions WHERE id = ?`,
        [id]
      );
      return row ? this._rowToPermission(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to get permission by ID: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get permissions by category
   */
  async getPermissionsByCategory(
    category: string
  ): Promise<Permission[]> {
    try {
      const rows = await this.db.getAllAsync<PermissionRow>(
        `SELECT * FROM permissions WHERE permission_category = ? ORDER BY permission_name ASC`,
        [category]
      );
      return rows.map((row) => this._rowToPermission(row));
    } catch (error) {
      throw new Error(
        `Failed to get permissions by category: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get dangerous permissions
   */
  async getDangerousPermissions(): Promise<Permission[]> {
    try {
      const rows = await this.db.getAllAsync<PermissionRow>(
        `SELECT * FROM permissions WHERE is_dangerous = 1 ORDER BY permission_category ASC, permission_name ASC`
      );
      return rows.map((row) => this._rowToPermission(row));
    } catch (error) {
      throw new Error(
        `Failed to get dangerous permissions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Add permission to app
   */
  async addAppPermission(appPermission: AppPermission): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT OR REPLACE INTO app_permissions (
          id, app_id, permission_id, is_granted, requested_at
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          appPermission.id,
          appPermission.appId,
          appPermission.permissionId,
          appPermission.isGranted !== undefined
            ? appPermission.isGranted
              ? 1
              : 0
            : null,
          appPermission.requestedAt,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to add app permission: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get permissions for an app
   */
  async getAppPermissions(appId: string): Promise<AppPermission[]> {
    try {
      const rows = await this.db.getAllAsync<AppPermissionRow>(
        `SELECT * FROM app_permissions WHERE app_id = ? ORDER BY requested_at DESC`,
        [appId]
      );
      return rows.map((row) => this._rowToAppPermission(row));
    } catch (error) {
      throw new Error(
        `Failed to get app permissions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get dangerous permissions for an app
   */
  async getAppDangerousPermissions(appId: string): Promise<Permission[]> {
    try {
      const rows = await this.db.getAllAsync<PermissionRow>(
        `SELECT p.* FROM permissions p
         INNER JOIN app_permissions ap ON p.id = ap.permission_id
         WHERE ap.app_id = ? AND p.is_dangerous = 1
         ORDER BY p.permission_category ASC, p.permission_name ASC`,
        [appId]
      );
      return rows.map((row) => this._rowToPermission(row));
    } catch (error) {
      throw new Error(
        `Failed to get app dangerous permissions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete app permission
   */
  async deleteAppPermission(id: string): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM app_permissions WHERE id = ?`, [id]);
    } catch (error) {
      throw new Error(
        `Failed to delete app permission: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear permissions for an app
   */
  async clearAppPermissions(appId: string): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM app_permissions WHERE app_id = ?`, [
        appId,
      ]);
    } catch (error) {
      throw new Error(
        `Failed to clear app permissions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Convert permission row to Permission object
   */
  private _rowToPermission(row: PermissionRow): Permission {
    return {
      id: row.id,
      permissionName: row.permission_name,
      permissionCategory: row.permission_category,
      isDangerous: (row.is_dangerous as unknown as number) === 1,
      description: row.description || undefined,
      platform: row.platform || undefined,
    };
  }

  /**
   * Convert app permission row to AppPermission object
   */
  private _rowToAppPermission(row: AppPermissionRow): AppPermission {
    return {
      id: row.id,
      appId: row.app_id,
      permissionId: row.permission_id,
      isGranted:
        row.is_granted === null
          ? undefined
          : (row.is_granted as unknown as number) === 1,
      requestedAt: row.requested_at,
    };
  }
}
