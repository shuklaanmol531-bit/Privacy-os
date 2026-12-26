/**
 * PermissionMonitoringService
 * Real-time permission access monitoring
 * Phase 1: Mock implementation with periodic checks
 * Phase 2: Android WorkManager + iOS app extensions
 */

import { activityLogService } from "./activityLogService";

/**
 * Permission request event
 */
export interface PermissionRequestEvent {
  appId: string;
  permissionId: string;
  timestamp: number;
  context?: {
    isScreenOn?: boolean;
    isOnWifi?: boolean;
    batteryPercentage?: number;
  };
}

/**
 * Permission event handler
 */
export type PermissionEventHandler = (event: PermissionRequestEvent) => Promise<void>;

/**
 * PermissionMonitoringService
 * Monitors permission access in real-time (mocked for phase 1)
 */
export class PermissionMonitoringService {
  private isMonitoring: boolean = false;
  private monitoringInterval: ReturnType<typeof setInterval> | null = null;
  private handlers: PermissionEventHandler[] = [];
  private mockEventQueue: PermissionRequestEvent[] = [];

  /**
   * Start monitoring for permission requests
   * Phase 1: Mock with simulated events
   * Phase 2: Use native monitoring
   */
  startMonitoring(): void {
    if (this.isMonitoring) {
      console.debug("Monitoring already active");
      return;
    }

    this.isMonitoring = true;
    console.debug("Permission monitoring started");

    // Phase 1: Simulate permission requests periodically
    this.monitoringInterval = setInterval(() => {
      this._processQueuedEvents();
    }, 5000); // Check every 5 seconds
  }

  /**
   * Stop monitoring for permission requests
   */
  stopMonitoring(): void {
    if (!this.isMonitoring) {
      return;
    }

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    this.isMonitoring = false;
    console.debug("Permission monitoring stopped");
  }

  /**
   * Register a handler for permission events
   *
   * @param handler Event handler function
   */
  onPermissionRequested(handler: PermissionEventHandler): void {
    this.handlers.push(handler);
  }

  /**
   * Unregister a handler
   *
   * @param handler Handler to remove
   */
  offPermissionRequested(handler: PermissionEventHandler): void {
    const index = this.handlers.indexOf(handler);
    if (index > -1) {
      this.handlers.splice(index, 1);
    }
  }

  /**
   * Simulate handling a permission request
   * Used for testing and demonstration
   *
   * @param event Permission request event
   */
  async handlePermissionRequest(event: PermissionRequestEvent): Promise<void> {
    // Log the event
    await activityLogService.logAccess(
      event.appId,
      event.permissionId,
      "PROMPTED",
      event.context
    );

    // Call all registered handlers
    for (const handler of this.handlers) {
      try {
        await handler(event);
      } catch (error) {
        console.error("Error in permission event handler:", error);
      }
    }
  }

  /**
   * Queue a mock permission request event for testing
   * Phase 1 only - for simulating permission requests
   *
   * @param appId Application ID
   * @param permissionId Permission ID
   */
  queueMockEvent(appId: string, permissionId: string): void {
    this.mockEventQueue.push({
      appId,
      permissionId,
      timestamp: Date.now(),
      context: {
        isScreenOn: true,
        isOnWifi: Math.random() > 0.5,
        batteryPercentage: 50 + Math.random() * 50,
      },
    });
  }

  /**
   * Check if currently monitoring
   *
   * @returns True if monitoring is active
   */
  isCurrentlyMonitoring(): boolean {
    return this.isMonitoring;
  }

  /**
   * Process queued mock events
   * @private
   */
  private async _processQueuedEvents(): Promise<void> {
    while (this.mockEventQueue.length > 0) {
      const event = this.mockEventQueue.shift();
      if (event) {
        try {
          await this.handlePermissionRequest(event);
        } catch (error) {
          console.error("Error processing queued event:", error);
        }
      }
    }
  }

  /**
   * Clear all queued events
   */
  clearQueuedEvents(): void {
    this.mockEventQueue = [];
  }

  /**
   * Get pending events count
   *
   * @returns Number of pending events
   */
  getPendingEventCount(): number {
    return this.mockEventQueue.length;
  }
}

// Singleton instance
let instance: PermissionMonitoringService | null = null;

/**
 * Get or create permission monitoring service
 *
 * @returns PermissionMonitoringService instance
 */
export function getPermissionMonitoringService(): PermissionMonitoringService {
  if (!instance) {
    instance = new PermissionMonitoringService();
  }
  return instance;
}

export const permissionMonitoringService = getPermissionMonitoringService();
