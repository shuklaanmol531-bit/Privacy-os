/**
 * MLService
 * ML-based policy recommendations using heuristics
 * Phase 1: Heuristic-based recommendations
 * Phase 2: TensorFlow.js inference
 */

/**
 * ML prediction result
 */
export interface MLPrediction {
  recommendation: "ALLOW" | "DENY" | "ASK";
  confidence: number; // 0.0 to 1.0
  scores: {
    ALLOW: number;
    DENY: number;
    ASK: number;
  };
}

/**
 * Feature vector for ML
 */
interface FeatureVector {
  permissionRiskLevel: number; // 0-1, normalized
  appCategory: number; // 0-1, based on category
  userAllowRatio: number; // 0-1, ratio of allow decisions
  isSystemApp: number; // 0 or 1
  isPopularApp: number; // 0-1, based on popularity
  timesSeen: number; // 0-1, normalized
  daysInstalled: number; // 0-1, normalized
  permissionsRequested: number; // 0-1, normalized count
  appTrustScore: number; // 0-1, computed
}

/**
 * User decision record
 */
interface UserDecisionRecord {
  appId: string;
  permissionId: string;
  decision: "ALLOW" | "DENY" | "ASK";
  timestamp: number;
  features?: FeatureVector;
}

/**
 * MLService
 * Provides ML-based policy recommendations
 */
export class MLService {
  private trainingData: UserDecisionRecord[] = [];
  private isTrained: boolean = false;
  private confidenceThreshold: number = 0.7;

  // Known popular apps (for feature computation)
  private popularApps = new Set([
    "com.facebook.katana",
    "com.whatsapp",
    "com.google.android.apps.maps",
    "com.instagram.android",
    "com.twitter.android",
    "com.reddit.frontpage",
    "com.spotify.music",
    "com.google.android.gm",
  ]);

  // Permission risk levels
  private permissionRiskMap: Record<string, number> = {
    location: 0.95,
    camera: 0.95,
    microphone: 0.9,
    photos: 0.7,
    contacts: 0.75,
    calendar: 0.5,
    notifications: 0.2,
    files: 0.8,
    clipboard: 0.4,
    calendar_read: 0.5,
    calendar_write: 0.6,
  };

  // App category trust scores
  private appCategoryTrustMap: Record<string, number> = {
    system: 0.9,
    productivity: 0.8,
    social: 0.5,
    messaging: 0.75,
    navigation: 0.8,
    media: 0.6,
    finance: 0.95,
    health: 0.9,
    utilities: 0.7,
    games: 0.4,
    default: 0.5,
  };

  /**
   * Record a user decision for training
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   * @param decision User's decision: ALLOW, DENY, ASK
   */
  recordUserDecision(
    appId: string,
    permissionId: string,
    decision: "ALLOW" | "DENY" | "ASK"
  ): void {
    this.trainingData.push({
      appId,
      permissionId,
      decision,
      timestamp: Date.now(),
    });

    // Auto-train if we have enough examples
    if (this.trainingData.length >= 10 && !this.isTrained) {
      this.trainModel();
    }
  }

  /**
   * Train the ML model (placeholder for phase 1)
   * In phase 2, this would use TensorFlow.js
   */
  trainModel(): void {
    if (this.trainingData.length < 5) {
      console.debug("Not enough training data to train model");
      return;
    }

    // Phase 1: Simple heuristic-based "training"
    // Just mark as trained - actual predictions use heuristics
    this.isTrained = true;
    console.debug(
      `Model "trained" on ${this.trainingData.length} examples`
    );
  }

  /**
   * Get ML model statistics
   *
   * @returns Model stats object
   */
  getModelStats(): {
    isTrained: boolean;
    trainingExamplesCount: number;
    confidenceThreshold: number;
  } {
    return {
      isTrained: this.isTrained,
      trainingExamplesCount: this.trainingData.length,
      confidenceThreshold: this.confidenceThreshold,
    };
  }

  /**
   * Predict policy for an app and permission using heuristics
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   * @returns ML prediction or null
   */
  predictPolicy(appId: string, permissionId: string): MLPrediction | null {
    // Build feature vector
    const features = this._buildFeatureVector(appId, permissionId);

    // Compute scores using heuristics
    const scores = this._computeScores(features);

    // Determine recommendation
    const recommendation = this._getRecommendation(scores);
    const confidence = Math.max(scores.ALLOW, scores.DENY, scores.ASK);

    // Only return prediction if confidence is above threshold
    if (confidence < this.confidenceThreshold) {
      return null;
    }

    return {
      recommendation,
      confidence,
      scores: {
        ALLOW: scores.ALLOW,
        DENY: scores.DENY,
        ASK: scores.ASK,
      },
    };
  }

  /**
   * Build feature vector from app and permission
   * @private
   */
  private _buildFeatureVector(appId: string, permissionId: string): FeatureVector {
    const permissionRisk = this.permissionRiskMap[permissionId] || 0.5;
    const appCategory = this._getAppCategory(appId);
    const isPopular = this.popularApps.has(appId) ? 1 : 0;
    const isSystem = appId.includes("android") || appId.includes("system") ? 1 : 0;

    // Compute user allow ratio from training data
    const appPermDecisions = this.trainingData.filter(
      (d) => d.appId === appId && d.permissionId === permissionId
    );
    const allowCount = appPermDecisions.filter((d) => d.decision === "ALLOW").length;
    const userAllowRatio =
      appPermDecisions.length > 0 ? allowCount / appPermDecisions.length : 0.5;

    return {
      permissionRiskLevel: permissionRisk,
      appCategory: this._categoryToScore(appCategory),
      userAllowRatio,
      isSystemApp: isSystem,
      isPopularApp: isPopular,
      timesSeen: Math.min(1, (appPermDecisions.length || 1) / 10),
      daysInstalled: 0.7, // Default to medium age
      permissionsRequested: 0.5, // Default to medium count
      appTrustScore: this.appCategoryTrustMap[appCategory] || 0.5,
    };
  }

  /**
   * Compute scores for each action using heuristics
   * @private
   */
  private _computeScores(
    features: FeatureVector
  ): {
    ALLOW: number;
    DENY: number;
    ASK: number;
  } {
    // High-risk permissions should default to ASK
    if (features.permissionRiskLevel > 0.8) {
      return {
        ALLOW: Math.max(0, features.userAllowRatio - 0.1),
        DENY: 0.1,
        ASK: 0.8 + (features.permissionRiskLevel - 0.8) * 2,
      };
    }

    // System apps and finance apps get higher ALLOW score
    if (features.isSystemApp || features.appTrustScore > 0.85) {
      return {
        ALLOW: 0.8 + features.userAllowRatio * 0.2,
        DENY: 0.05,
        ASK: 0.15 - features.userAllowRatio * 0.1,
      };
    }

    // Popular apps get slightly higher scores
    if (features.isPopularApp) {
      return {
        ALLOW: 0.5 + features.userAllowRatio * 0.3,
        DENY: 0.1 + (1 - features.appTrustScore) * 0.2,
        ASK: 0.4 - features.userAllowRatio * 0.2,
      };
    }

    // Default heuristic: medium scores, favor ASK for unknown apps
    return {
      ALLOW: 0.3 + features.userAllowRatio * 0.3,
      DENY: 0.2 + (1 - features.appTrustScore) * 0.2,
      ASK: 0.5 - features.userAllowRatio * 0.2,
    };
  }

  /**
   * Get recommendation from scores
   * @private
   */
  private _getRecommendation(scores: {
    ALLOW: number;
    DENY: number;
    ASK: number;
  }): "ALLOW" | "DENY" | "ASK" {
    if (scores.DENY > scores.ALLOW && scores.DENY > scores.ASK) {
      return "DENY";
    }
    if (scores.ASK > scores.ALLOW && scores.ASK > scores.DENY) {
      return "ASK";
    }
    return "ALLOW";
  }

  /**
   * Get app category from app ID heuristics
   * @private
   */
  private _getAppCategory(appId: string): string {
    if (appId.includes("facebook")) return "social";
    if (appId.includes("whatsapp")) return "messaging";
    if (appId.includes("maps")) return "navigation";
    if (appId.includes("gmail") || appId.includes("mail"))
      return "productivity";
    if (appId.includes("spotify") || appId.includes("music"))
      return "media";
    if (appId.includes("bank") || appId.includes("paypal"))
      return "finance";
    if (appId.includes("health") || appId.includes("fitbit"))
      return "health";
    if (appId.includes("android") || appId.includes("system"))
      return "system";
    if (appId.includes("game")) return "games";
    return "default";
  }

  /**
   * Convert category to score
   * @private
   */
  private _categoryToScore(category: string): number {
    const scoreMap: Record<string, number> = {
      system: 0.9,
      finance: 0.8,
      productivity: 0.7,
      health: 0.8,
      messaging: 0.6,
      navigation: 0.7,
      media: 0.5,
      social: 0.4,
      games: 0.3,
      default: 0.5,
    };
    return scoreMap[category] || 0.5;
  }

  /**
   * Reset model and training data
   */
  reset(): void {
    this.trainingData = [];
    this.isTrained = false;
  }
}

// Singleton instance
let instance: MLService | null = null;

/**
 * Get or create ML service
 *
 * @returns MLService instance
 */
export function getMLService(): MLService {
  if (!instance) {
    instance = new MLService();
  }
  return instance;
}

export const mlService = getMLService();
