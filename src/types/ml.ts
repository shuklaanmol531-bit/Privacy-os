import { z } from "zod";

/**
 * ML training data
 */
export interface MLTrainingData {
  id: string;
  appId: string;
  permissionId: string;
  userDecision: "ALLOW" | "DENY" | "ASK";
  features: FeatureVector;
  createdAt: number;
}

/**
 * Feature vector for ML model
 * 20-30 normalized features (all numbers, normalized to 0-1)
 */
export interface FeatureVector {
  appCategory: number;
  permissionsRequested: number;
  publisherId: number;
  permissionCategory: number;
  userAllowRatio: number;
  previousDecisionsCount: number;
  timeOfDay: number;
  isOnWifi: number;
  appInstallAgeDays: number;
  batteryPercentage: number;
  isSystemApp: number;
  isDangerousPermission: number;
  [key: string]: number;
}

/**
 * ML model prediction result
 */
export interface ModelPrediction {
  recommendation: "ALLOW" | "DENY" | "ASK";
  confidence: number; // 0.0-1.0
  scores: {
    ALLOW: number;
    DENY: number;
    ASK: number;
  };
}

/**
 * Model version metadata
 */
export interface ModelVersion {
  id: string;
  version: number;
  createdAt: number;
  trainingExamplesCount: number;
  validationAccuracy?: number;
  isActive: boolean;
}

/**
 * ML model statistics
 */
export interface MLModelStats {
  isTrained: boolean;
  trainingExamplesCount: number;
  lastTrainedAt?: number;
  validationAccuracy?: number;
  modelVersion?: number;
  confidenceThreshold: number;
}

/**
 * Zod schema for FeatureVector
 */
export const FeatureVectorSchema = z.record(z.string(), z.any()).optional();

/**
 * Zod schema for MLTrainingData
 */
export const MLTrainingDataSchema = z.object({
  id: z.string().min(1),
  appId: z.string().min(1),
  permissionId: z.string().min(1),
  userDecision: z.enum(["ALLOW", "DENY", "ASK"]),
  features: z.record(z.string(), z.any()).optional(),
  createdAt: z.number().int().positive(),
});

/**
 * Zod schema for ModelPrediction
 */
export const ModelPredictionSchema = z.object({
  recommendation: z.enum(["ALLOW", "DENY", "ASK"]),
  confidence: z.number().min(0).max(1),
  scores: z.object({
    ALLOW: z.number(),
    DENY: z.number(),
    ASK: z.number(),
  }),
});

export type MLTrainingDataInput = z.infer<typeof MLTrainingDataSchema>;
export type ModelPredictionOutput = z.infer<typeof ModelPredictionSchema>;
