/**
 * ML Training Data DAO (Data Access Object)
 * Handles all database operations for ML training data
 */

import { SQLiteDatabase } from "expo-sqlite";

export interface MLTrainingData {
  id: string;
  appId: string;
  permissionId: string;
  userDecision: "ALLOW" | "DENY" | "ASK";
  features: Record<string, any>;
  createdAt: number;
}

export interface ModelVersion {
  id: string;
  version: number;
  modelData: ArrayBuffer;
  createdAt: number;
  trainingExamplesCount: number;
  validationAccuracy?: number;
  isActive: boolean;
}

interface MLTrainingDataRow {
  id: string;
  app_id: string;
  permission_id: string;
  user_decision: string;
  features: string;
  created_at: number;
}

interface ModelVersionRow {
  id: string;
  version: number;
  model_data: ArrayBuffer;
  created_at: number;
  training_examples_count: number;
  validation_accuracy: number | null;
  is_active: boolean;
}

/**
 * MLTrainingDataDao class for ML training data operations
 */
export class MLTrainingDataDao {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Add training data entry
   */
  async addTrainingData(data: MLTrainingData): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT INTO ml_training_data (
          id, app_id, permission_id, user_decision, features, created_at
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          data.id,
          data.appId,
          data.permissionId,
          data.userDecision,
          JSON.stringify(data.features),
          data.createdAt,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to add training data: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get all training data
   */
  async getAllTrainingData(): Promise<MLTrainingData[]> {
    try {
      const rows = await this.db.getAllAsync<MLTrainingDataRow>(
        `SELECT * FROM ml_training_data ORDER BY created_at DESC`
      );
      return rows.map((row) => this._rowToTrainingData(row));
    } catch (error) {
      throw new Error(
        `Failed to get training data: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get training data for a specific app
   */
  async getTrainingDataByApp(appId: string): Promise<MLTrainingData[]> {
    try {
      const rows = await this.db.getAllAsync<MLTrainingDataRow>(
        `SELECT * FROM ml_training_data WHERE app_id = ? ORDER BY created_at DESC`,
        [appId]
      );
      return rows.map((row) => this._rowToTrainingData(row));
    } catch (error) {
      throw new Error(
        `Failed to get training data by app: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get training data count
   */
  async getTrainingDataCount(): Promise<number> {
    try {
      const result = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM ml_training_data`
      );
      return result?.count ?? 0;
    } catch (error) {
      throw new Error(
        `Failed to get training data count: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear all training data
   */
  async clearTrainingData(): Promise<void> {
    try {
      await this.db.runAsync(`DELETE FROM ml_training_data`);
    } catch (error) {
      throw new Error(
        `Failed to clear training data: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Save model version
   */
  async saveModelVersion(model: ModelVersion): Promise<void> {
    try {
      await this.db.runAsync(
        `INSERT INTO model_versions (
          id, version, model_data, created_at,
          training_examples_count, validation_accuracy, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          model.id,
          model.version,
          model.modelData,
          model.createdAt,
          model.trainingExamplesCount,
          model.validationAccuracy || null,
          model.isActive ? 1 : 0,
        ]
      );
    } catch (error) {
      throw new Error(
        `Failed to save model version: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get active model
   */
  async getActiveModel(): Promise<ModelVersion | null> {
    try {
      const row = await this.db.getFirstAsync<ModelVersionRow>(
        `SELECT * FROM model_versions WHERE is_active = 1 ORDER BY version DESC LIMIT 1`
      );
      return row ? this._rowToModelVersion(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to get active model: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get model by version
   */
  async getModelByVersion(version: number): Promise<ModelVersion | null> {
    try {
      const row = await this.db.getFirstAsync<ModelVersionRow>(
        `SELECT * FROM model_versions WHERE version = ?`,
        [version]
      );
      return row ? this._rowToModelVersion(row) : null;
    } catch (error) {
      throw new Error(
        `Failed to get model by version: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get all model versions
   */
  async getAllModelVersions(): Promise<ModelVersion[]> {
    try {
      const rows = await this.db.getAllAsync<ModelVersionRow>(
        `SELECT * FROM model_versions ORDER BY version DESC`
      );
      return rows.map((row) => this._rowToModelVersion(row));
    } catch (error) {
      throw new Error(
        `Failed to get model versions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Set model as active (deactivate others)
   */
  async setActiveModel(modelId: string): Promise<void> {
    try {
      // Deactivate all models
      await this.db.runAsync(`UPDATE model_versions SET is_active = 0`);

      // Activate the specified model
      await this.db.runAsync(
        `UPDATE model_versions SET is_active = 1 WHERE id = ?`,
        [modelId]
      );
    } catch (error) {
      throw new Error(
        `Failed to set active model: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete old model versions (keep last N versions)
   */
  async deleteOldModelVersions(keepCount: number = 10): Promise<number> {
    try {
      // Get the version number to delete before
      const result = await this.db.getFirstAsync<{ version: number }>(
        `SELECT version FROM model_versions ORDER BY version DESC LIMIT 1 OFFSET ?`,
        [keepCount - 1]
      );

      if (!result) {
        return 0; // Less than keepCount versions exist
      }

      const countResult = await this.db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM model_versions WHERE version < ?`,
        [result.version]
      );
      const count = countResult?.count ?? 0;

      await this.db.runAsync(
        `DELETE FROM model_versions WHERE version < ?`,
        [result.version]
      );

      return count;
    } catch (error) {
      throw new Error(
        `Failed to delete old model versions: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Convert training data row to MLTrainingData
   */
  private _rowToTrainingData(row: MLTrainingDataRow): MLTrainingData {
    return {
      id: row.id,
      appId: row.app_id,
      permissionId: row.permission_id,
      userDecision: row.user_decision as "ALLOW" | "DENY" | "ASK",
      features: JSON.parse(row.features),
      createdAt: row.created_at,
    };
  }

  /**
   * Convert model version row to ModelVersion
   */
  private _rowToModelVersion(row: ModelVersionRow): ModelVersion {
    return {
      id: row.id,
      version: row.version,
      modelData: row.model_data,
      createdAt: row.created_at,
      trainingExamplesCount: row.training_examples_count,
      validationAccuracy: row.validation_accuracy || undefined,
      isActive: (row.is_active as unknown as number) === 1,
    };
  }
}
