/**
 * SQLite Schema and Migrations
 * Defines database tables for Privacy OS local persistence
 */

import { SQLiteDatabase } from "expo-sqlite";

/**
 * Database schema version
 */
export const DB_VERSION = 1;

/**
 * SQL statements for creating tables
 */
export const CREATE_TABLES = `
  -- Policies table: stores user-defined privacy policies
  CREATE TABLE IF NOT EXISTS policies (
    id TEXT PRIMARY KEY NOT NULL,
    natural_language_input TEXT NOT NULL,
    application_id TEXT NOT NULL,
    permission TEXT NOT NULL,
    action TEXT NOT NULL CHECK(action IN ('ALLOW', 'BLOCK', 'ALLOW_ONCE', 'ALLOW_ON_DEMAND')),
    status TEXT NOT NULL CHECK(status IN ('VERIFIED', 'NEEDS_USER_ACTION', 'PENDING_VERIFICATION', 'UNSUPPORTED', 'FAILED')) DEFAULT 'PENDING_VERIFICATION',
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    created_timestamp INTEGER NOT NULL,
    updated_timestamp INTEGER NOT NULL
  );

  -- Applications cache table: caches app metadata for quick access
  CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    icon TEXT,
    platform_availability TEXT NOT NULL,
    supported_permissions TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  -- Activity log table: tracks policy operations and verification events
  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY NOT NULL,
    policy_id TEXT,
    action_type TEXT NOT NULL CHECK(action_type IN ('POLICY_CREATED', 'POLICY_UPDATED', 'POLICY_DELETED', 'VERIFICATION_STARTED', 'VERIFICATION_COMPLETED', 'VERIFICATION_FAILED', 'USER_ACTION_REQUIRED')),
    description TEXT NOT NULL,
    metadata TEXT,
    created_at TEXT NOT NULL,
    created_timestamp INTEGER NOT NULL,
    FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE SET NULL
  );

  -- Create indexes for better query performance
  CREATE INDEX IF NOT EXISTS idx_policies_application_id ON policies(application_id);
  CREATE INDEX IF NOT EXISTS idx_policies_status ON policies(status);
  CREATE INDEX IF NOT EXISTS idx_policies_created_at ON policies(created_timestamp);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_policy_id ON activity_logs(policy_id);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_action_type ON activity_logs(action_type);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_timestamp);
`;

/**
 * Migration: Add new columns or alter tables
 * Run when upgrading from previous schema versions
 */
export const MIGRATIONS: Record<number, string> = {
  1: CREATE_TABLES,
  // Future migrations go here
  // 2: 'ALTER TABLE policies ADD COLUMN custom_field TEXT;'
};

/**
 * Initialize database schema
 * Creates tables and runs migrations as needed
 *
 * @param db SQLiteDatabase instance
 * @throws Error if schema creation fails
 */
export async function initializeSchema(db: SQLiteDatabase): Promise<void> {
  try {
    // Execute all schema creation statements
    await db.execAsync(CREATE_TABLES);
  } catch (error) {
    // Log but don't throw for idempotent operations (table already exists)
    if (
      error instanceof Error &&
      error.message.includes("already exists")
    ) {
      console.debug("Tables already exist, skipping creation");
    } else {
      throw new Error(
        `Failed to initialize database schema: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }
}

/**
 * Run migrations to upgrade database schema
 *
 * @param db SQLiteDatabase instance
 * @param fromVersion Current database version
 * @param toVersion Target database version
 */
export async function runMigrations(
  db: SQLiteDatabase,
  fromVersion: number,
  toVersion: number
): Promise<void> {
  try {
    for (let version = fromVersion + 1; version <= toVersion; version++) {
      const migration = MIGRATIONS[version];
      if (migration) {
        console.debug(`Running migration ${version}...`);
        await db.execAsync(migration);
      }
    }
  } catch (error) {
    throw new Error(
      `Migration failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Get current database version from user_version pragma
 *
 * @param db SQLiteDatabase instance
 * @returns Current database version
 */
export async function getDatabaseVersion(db: SQLiteDatabase): Promise<number> {
  try {
    const result = await db.getFirstAsync<{ user_version: number }>(
      "PRAGMA user_version"
    );
    return result?.user_version ?? 0;
  } catch (error) {
    console.error("Failed to get database version:", error);
    return 0;
  }
}

/**
 * Set database version using user_version pragma
 *
 * @param db SQLiteDatabase instance
 * @param version Version number to set
 */
export async function setDatabaseVersion(
  db: SQLiteDatabase,
  version: number
): Promise<void> {
  try {
    await db.execAsync(`PRAGMA user_version = ${version}`);
  } catch (error) {
    throw new Error(
      `Failed to set database version: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
