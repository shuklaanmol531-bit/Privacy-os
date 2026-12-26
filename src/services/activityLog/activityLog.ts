/**
 * Activity Log Service
 * Manages logging and retrieval of system activities
 * 
 * Records:
 * - Policy creation, deletion, and updates
 * - Permission verification attempts
 * - User actions and errors
 * - Unsupported operations
 */

import { ActivityLogEntry, ActivityLogEventType } from "@/types";

/**
 * Activity type enum for strong typing
 */
export enum ActivityType {
  POLICY_CREATED = "policy_created",
  POLICY_DELETED = "policy_deleted",
  POLICY_UPDATED = "policy_updated",
  USER_ACTION_REQUIRED = "user_action_required",
  PERMISSION_VERIFIED = "permission_verified",
  PERMISSION_VERIFICATION_FAILED = "permission_verification_failed",
  ERROR_OCCURRED = "error_occurred",
  UNSUPPORTED_OPERATION = "unsupported_operation",
}

/**
 * Activity log entry with additional metadata
 */
export interface ActivityLogEntryExtended extends ActivityLogEntry {
  applicationName?: string;
  permissionName?: string;
  details?: Record<string, unknown>;
}

/**
 * Activity log service
 * In-memory storage for activities (can be persisted to SQLite later)
 */
class ActivityLogService {
  private activities: ActivityLogEntryExtended[] = [];
  private maxActivities = 1000; // Keep last 1000 activities

  /**
   * Log an activity
   */
  public logActivity(
    eventType: ActivityType,
    message: string,
    options?: {
      policyId?: string;
      applicationId?: string;
      applicationName?: string;
      permissionName?: string;
      details?: Record<string, unknown>;
    }
  ): ActivityLogEntryExtended {
    const activity: ActivityLogEntryExtended = {
      id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      eventType: eventType as ActivityLogEventType,
      policyId: options?.policyId,
      applicationId: options?.applicationId,
      applicationName: options?.applicationName,
      permissionName: options?.permissionName,
      message,
      timestamp: new Date(),
      details: options?.details,
    };

    // Add to activities list
    this.activities.unshift(activity);

    // Keep only the last maxActivities
    if (this.activities.length > this.maxActivities) {
      this.activities = this.activities.slice(0, this.maxActivities);
    }

    return activity;
  }

  /**
   * Log policy created event
   */
  public logPolicyCreated(
    policyId: string,
    applicationId: string,
    applicationName: string,
    permission: string,
    action: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.POLICY_CREATED,
      `Policy created for ${applicationName}: ${action} ${permission}`,
      {
        policyId,
        applicationId,
        applicationName,
        permissionName: permission,
        details: { action },
      }
    );
  }

  /**
   * Log policy deleted event
   */
  public logPolicyDeleted(
    policyId: string,
    applicationId: string,
    applicationName: string,
    permission: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.POLICY_DELETED,
      `Policy removed for ${applicationName}: ${permission}`,
      {
        policyId,
        applicationId,
        applicationName,
        permissionName: permission,
      }
    );
  }

  /**
   * Log policy updated event
   */
  public logPolicyUpdated(
    policyId: string,
    applicationId: string,
    applicationName: string,
    changes: Record<string, unknown>
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.POLICY_UPDATED,
      `Policy updated for ${applicationName}`,
      {
        policyId,
        applicationId,
        applicationName,
        details: changes,
      }
    );
  }

  /**
   * Log permission verification event
   */
  public logPermissionVerified(
    applicationId: string,
    applicationName: string,
    permission: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.PERMISSION_VERIFIED,
      `Permission verified for ${applicationName}: ${permission}`,
      {
        applicationId,
        applicationName,
        permissionName: permission,
      }
    );
  }

  /**
   * Log permission verification failure
   */
  public logPermissionVerificationFailed(
    applicationId: string,
    applicationName: string,
    permission: string,
    reason: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.PERMISSION_VERIFICATION_FAILED,
      `Failed to verify permission for ${applicationName}: ${permission} - ${reason}`,
      {
        applicationId,
        applicationName,
        permissionName: permission,
        details: { reason },
      }
    );
  }

  /**
   * Log user action required event
   */
  public logUserActionRequired(
    applicationId: string,
    applicationName: string,
    action: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.USER_ACTION_REQUIRED,
      `User action required for ${applicationName}: ${action}`,
      {
        applicationId,
        applicationName,
        details: { action },
      }
    );
  }

  /**
   * Log error event
   */
  public logError(
    message: string,
    applicationId?: string,
    applicationName?: string,
    errorDetails?: Record<string, unknown>
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.ERROR_OCCURRED,
      `Error: ${message}`,
      {
        applicationId,
        applicationName,
        details: errorDetails,
      }
    );
  }

  /**
   * Log unsupported operation event
   */
  public logUnsupportedOperation(
    operationType: string,
    applicationId?: string,
    applicationName?: string,
    reason?: string
  ): ActivityLogEntryExtended {
    return this.logActivity(
      ActivityType.UNSUPPORTED_OPERATION,
      `Unsupported operation: ${operationType}${reason ? ` - ${reason}` : ""}`,
      {
        applicationId,
        applicationName,
        details: { operationType, reason },
      }
    );
  }

  /**
   * Get all activities
   */
  public getAllActivities(): ActivityLogEntryExtended[] {
    return [...this.activities];
  }

  /**
   * Get activities filtered by event type
   */
  public getActivitiesByType(eventType: ActivityType): ActivityLogEntryExtended[] {
    return this.activities.filter((a) => a.eventType === eventType);
  }

  /**
   * Get activities for a specific application
   */
  public getActivitiesByApplication(applicationId: string): ActivityLogEntryExtended[] {
    return this.activities.filter((a) => a.applicationId === applicationId);
  }

  /**
   * Get activities for a specific policy
   */
  public getActivitiesByPolicy(policyId: string): ActivityLogEntryExtended[] {
    return this.activities.filter((a) => a.policyId === policyId);
  }

  /**
   * Search activities by message
   */
  public searchActivities(query: string): ActivityLogEntryExtended[] {
    const lowerQuery = query.toLowerCase();
    return this.activities.filter((a) =>
      a.message.toLowerCase().includes(lowerQuery) ||
      a.applicationName?.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Get recent activities with pagination
   */
  public getRecentActivities(limit: number = 50, offset: number = 0): ActivityLogEntryExtended[] {
    return this.activities.slice(offset, offset + limit);
  }

  /**
   * Get activities within a time range
   */
  public getActivitiesByTimeRange(
    startTime: Date,
    endTime: Date
  ): ActivityLogEntryExtended[] {
    return this.activities.filter(
      (a) => a.timestamp >= startTime && a.timestamp <= endTime
    );
  }

  /**
   * Get today's activities
   */
  public getTodayActivities(): ActivityLogEntryExtended[] {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    return this.getActivitiesByTimeRange(startOfDay, endOfDay);
  }

  /**
   * Get activities by date (specific day)
   */
  public getActivitiesByDate(date: Date): ActivityLogEntryExtended[] {
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    return this.getActivitiesByTimeRange(startOfDay, endOfDay);
  }

  /**
   * Clear all activities (use with caution)
   */
  public clearAllActivities(): void {
    this.activities = [];
  }

  /**
   * Clear activities older than a certain date
   */
  public clearActivitiesOlderThan(date: Date): number {
    const beforeLength = this.activities.length;
    this.activities = this.activities.filter((a) => a.timestamp >= date);
    return beforeLength - this.activities.length;
  }

  /**
   * Get activity statistics
   */
  public getStatistics(): {
    totalActivities: number;
    activitiesByType: Record<string, number>;
    activitiesByApplication: Record<string, number>;
    lastActivityTime: Date | null;
  } {
    const stats = {
      totalActivities: this.activities.length,
      activitiesByType: {} as Record<string, number>,
      activitiesByApplication: {} as Record<string, number>,
      lastActivityTime: this.activities[0]?.timestamp || null,
    };

    for (const activity of this.activities) {
      // Count by type
      stats.activitiesByType[activity.eventType] =
        (stats.activitiesByType[activity.eventType] || 0) + 1;

      // Count by application
      if (activity.applicationName) {
        stats.activitiesByApplication[activity.applicationName] =
          (stats.activitiesByApplication[activity.applicationName] || 0) + 1;
      }
    }

    return stats;
  }
}

// Export singleton instance
export const activityLogService = new ActivityLogService();

// Add sample activities for demonstration
export function initializeSampleActivities(): void {
  const now = new Date();

  // Sample activities from the last 7 days
  const sampleActivities = [
    {
      type: ActivityType.POLICY_CREATED,
      app: "ChatGPT",
      perm: "Location",
      action: "BLOCK",
      minutesAgo: 15,
    },
    {
      type: ActivityType.PERMISSION_VERIFIED,
      app: "Instagram",
      perm: "Camera",
      minutesAgo: 45,
    },
    {
      type: ActivityType.POLICY_CREATED,
      app: "TikTok",
      perm: "Contacts",
      action: "BLOCK",
      minutesAgo: 120,
    },
    {
      type: ActivityType.USER_ACTION_REQUIRED,
      app: "Snapchat",
      perm: "Microphone",
      minutesAgo: 180,
    },
    {
      type: ActivityType.PERMISSION_VERIFICATION_FAILED,
      app: "WhatsApp",
      perm: "Photos",
      minutesAgo: 240,
    },
    {
      type: ActivityType.POLICY_UPDATED,
      app: "Telegram",
      perm: "Contacts",
      minutesAgo: 1440,
    },
    {
      type: ActivityType.POLICY_DELETED,
      app: "Messenger",
      perm: "Location",
      minutesAgo: 2880,
    },
    {
      type: ActivityType.ERROR_OCCURRED,
      app: "Discord",
      minutesAgo: 4320,
    },
    {
      type: ActivityType.UNSUPPORTED_OPERATION,
      app: "Viber",
      minutesAgo: 5760,
    },
    {
      type: ActivityType.POLICY_CREATED,
      app: "Signal",
      perm: "Calendar",
      action: "ALLOW_ONCE",
      minutesAgo: 7200,
    },
  ];

  for (const sample of sampleActivities) {
    const timestamp = new Date(now.getTime() - sample.minutesAgo * 60000);
    const activity: ActivityLogEntryExtended = {
      id: `sample-activity-${Math.random().toString(36).substr(2, 9)}`,
      eventType: sample.type as ActivityLogEventType,
      applicationName: sample.app,
      applicationId: `app-${sample.app.toLowerCase()}`,
      permissionName: sample.perm,
      message:
        sample.type === ActivityType.POLICY_CREATED
          ? `Policy created for ${sample.app}: ${sample.action} ${sample.perm}`
          : sample.type === ActivityType.PERMISSION_VERIFIED
            ? `Permission verified for ${sample.app}: ${sample.perm}`
            : sample.type === ActivityType.USER_ACTION_REQUIRED
              ? `User action required for ${sample.app}: ${sample.perm}`
              : sample.type === ActivityType.PERMISSION_VERIFICATION_FAILED
                ? `Failed to verify permission for ${sample.app}: ${sample.perm}`
                : sample.type === ActivityType.POLICY_UPDATED
                  ? `Policy updated for ${sample.app}`
                  : sample.type === ActivityType.POLICY_DELETED
                    ? `Policy removed for ${sample.app}`
                    : sample.type === ActivityType.ERROR_OCCURRED
                      ? `Error occurred with ${sample.app}`
                      : `Unsupported operation for ${sample.app}`,
      timestamp,
    };

    // Add directly to avoid exceeding max activities limit during initialization
    activityLogService["activities"].unshift(activity);
  }
}
