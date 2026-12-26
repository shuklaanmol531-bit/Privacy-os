/**
 * SQLite Schema and Migrations
 * Defines database tables for Privacy OS local persistence
 */

import { SQLiteDatabase } from "expo-sqlite";

/**
 * Database schema version
 */
export const DB_VERSION = 2;

/**
 * SQL statements for creating tables
 */
export const CREATE_TABLES = `
  -- Apps table: metadata about scanned applications
  CREATE TABLE IF NOT EXISTS apps (
    id TEXT PRIMARY KEY,
    package_id TEXT NOT NULL UNIQUE,
    app_name TEXT NOT NULL,
    icon BLOB,
    version TEXT,
    installer_source TEXT,
    category TEXT,
    is_system_app BOOLEAN DEFAULT 0,
    scanned_at INTEGER NOT NULL,
    first_seen INTEGER NOT NULL,
    last_seen INTEGER NOT NULL
  );

  -- Permissions table: permission metadata (read-only, populated at init)
  CREATE TABLE IF NOT EXISTS permissions (
    id TEXT PRIMARY KEY,
    permission_name TEXT NOT NULL UNIQUE,
    permission_category TEXT NOT NULL,
    is_dangerous BOOLEAN NOT NULL,
    description TEXT,
    platform TEXT
  );

  -- App_permissions: junction table mapping apps to permissions
  CREATE TABLE IF NOT EXISTS app_permissions (
    id TEXT PRIMARY KEY,
    app_id TEXT NOT NULL,
    permission_id TEXT NOT NULL,
    is_granted BOOLEAN,
    requested_at INTEGER NOT NULL,
    FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id),
    UNIQUE(app_id, permission_id)
  );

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
    updated_timestamp INTEGER NOT NULL,
    app_id TEXT,
    permission_id TEXT,
    policy_action TEXT CHECK(policy_action IN ('ALLOW', 'DENY', 'ASK', 'ASK_ONCE')),
    conditions JSON,
    ml_confidence REAL DEFAULT 0.0,
    FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
  );

  -- Activity log table: tracks policy operations and permission access
  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY NOT NULL,
    policy_id TEXT,
    action_type TEXT NOT NULL CHECK(action_type IN ('POLICY_CREATED', 'POLICY_UPDATED', 'POLICY_DELETED', 'VERIFICATION_STARTED', 'VERIFICATION_COMPLETED', 'VERIFICATION_FAILED', 'USER_ACTION_REQUIRED', 'GRANTED', 'DENIED', 'PROMPTED')),
    description TEXT NOT NULL,
    metadata TEXT,
    created_at TEXT NOT NULL,
    created_timestamp INTEGER NOT NULL,
    app_id TEXT,
    permission_id TEXT,
    action_taken TEXT,
    timestamp INTEGER,
    context JSON,
    FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE SET NULL,
    FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE SET NULL,
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
  );

  -- ML training data: stores training examples for model
  CREATE TABLE IF NOT EXISTS ml_training_data (
    id TEXT PRIMARY KEY,
    app_id TEXT NOT NULL,
    permission_id TEXT NOT NULL,
    user_decision TEXT NOT NULL CHECK(user_decision IN ('ALLOW', 'DENY', 'ASK')),
    features JSON NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
  );

  -- Model versions: stores ML model snapshots
  CREATE TABLE IF NOT EXISTS model_versions (
    id TEXT PRIMARY KEY,
    version INTEGER NOT NULL UNIQUE,
    model_data BLOB NOT NULL,
    created_at INTEGER NOT NULL,
    training_examples_count INTEGER NOT NULL,
    validation_accuracy REAL,
    is_active BOOLEAN DEFAULT 0
  );

  -- Error logs: tracks application errors
  CREATE TABLE IF NOT EXISTS error_logs (
    id TEXT PRIMARY KEY,
    message TEXT NOT NULL,
    stack TEXT,
    context JSON,
    severity TEXT NOT NULL,
    timestamp INTEGER NOT NULL
  );

  -- Create indexes for better query performance
  CREATE INDEX IF NOT EXISTS idx_apps_package_id ON apps(package_id);
  CREATE INDEX IF NOT EXISTS idx_apps_category ON apps(category);
  CREATE INDEX IF NOT EXISTS idx_permissions_category ON permissions(permission_category);
  CREATE INDEX IF NOT EXISTS idx_permissions_is_dangerous ON permissions(is_dangerous);
  CREATE INDEX IF NOT EXISTS idx_app_permissions_app_id ON app_permissions(app_id);
  CREATE INDEX IF NOT EXISTS idx_app_permissions_permission_id ON app_permissions(permission_id);
  CREATE INDEX IF NOT EXISTS idx_policies_application_id ON policies(application_id);
  CREATE INDEX IF NOT EXISTS idx_policies_app_id ON policies(app_id);
  CREATE INDEX IF NOT EXISTS idx_policies_permission_id ON policies(permission_id);
  CREATE INDEX IF NOT EXISTS idx_policies_status ON policies(status);
  CREATE INDEX IF NOT EXISTS idx_policies_created_at ON policies(created_timestamp);
  CREATE INDEX IF NOT EXISTS idx_policies_updated_at ON policies(updated_at);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_policy_id ON activity_logs(policy_id);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_app_id ON activity_logs(app_id);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_permission_id ON activity_logs(permission_id);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_action_type ON activity_logs(action_type);
  CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp);
  CREATE INDEX IF NOT EXISTS idx_ml_training_data_created_at ON ml_training_data(created_at);
  CREATE INDEX IF NOT EXISTS idx_error_logs_timestamp ON error_logs(timestamp);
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
