import { SAMPLE_APPLICATIONS } from "../constants/sampleApplications";
import { SAMPLE_POLICIES } from "../constants/samplePolicies";
import { Application } from "../types/application";
import { PrivacyPolicy } from "../types/policy";

/**
 * Sample Data Loader
 * Initializes the application with sample data on first launch
 * This utility checks if data exists and populates it if needed
 */

export interface SampleDataLoadResult {
  applicationsLoaded: number;
  policiesLoaded: number;
  timestamp: Date;
  success: boolean;
}

/**
 * Check if sample data has already been loaded
 * This would typically check SQLite or persistent storage
 * For now, we use a simple in-memory flag with localStorage
 */
export const isSampleDataLoaded = (): boolean => {
  try {
    // In a real app, this would check SQLite
    // For React Native, we can use AsyncStorage
    const loaded = typeof window !== "undefined" && 
      localStorage.getItem("SAMPLE_DATA_LOADED") === "true";
    return loaded;
  } catch {
    return false;
  }
};

/**
 * Mark sample data as loaded
 */
const markSampleDataLoaded = (): void => {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem("SAMPLE_DATA_LOADED", "true");
      localStorage.setItem("SAMPLE_DATA_LOAD_TIME", new Date().toISOString());
    }
  } catch {
    console.warn("Could not mark sample data as loaded");
  }
};

/**
 * Get sample applications
 * Returns the complete application catalogue
 */
export const getSampleApplications = (): Application[] => {
  return [...SAMPLE_APPLICATIONS];
};

/**
 * Get sample policies
 * Returns the sample policies for demonstration
 */
export const getSamplePolicies = (): PrivacyPolicy[] => {
  return [...SAMPLE_POLICIES];
};

/**
 * Initialize sample data
 * Loads sample applications and policies if not already loaded
 * 
 * This should be called once on app startup
 * 
 * @returns Result object with counts and status
 */
export const initializeSampleData = (): SampleDataLoadResult => {
  const result: SampleDataLoadResult = {
    applicationsLoaded: 0,
    policiesLoaded: 0,
    timestamp: new Date(),
    success: false,
  };

  try {
    // Check if already loaded
    if (isSampleDataLoaded()) {
      console.log("Sample data already loaded, skipping initialization");
      result.success = true;
      return result;
    }

    // Get sample data
    const applications = getSampleApplications();
    const policies = getSamplePolicies();

    result.applicationsLoaded = applications.length;
    result.policiesLoaded = policies.length;

    // In a real app, this would insert into SQLite database
    // For now, we just mark as loaded
    markSampleDataLoaded();

    console.log(
      `Sample data initialized: ${applications.length} applications, ${policies.length} policies`
    );

    result.success = true;
    return result;
  } catch (error) {
    console.error("Failed to initialize sample data:", error);
    result.success = false;
    return result;
  }
};

/**
 * Reset sample data (for development/testing)
 * Clears the loaded flag so data can be reloaded
 */
export const resetSampleData = (): void => {
  try {
    if (typeof window !== "undefined") {
      localStorage.removeItem("SAMPLE_DATA_LOADED");
      localStorage.removeItem("SAMPLE_DATA_LOAD_TIME");
    }
    console.log("Sample data reset");
  } catch (error) {
    console.error("Failed to reset sample data:", error);
  }
};

/**
 * Get sample data statistics
 */
export const getSampleDataStats = () => {
  const applications = getSampleApplications();
  const policies = getSamplePolicies();

  const stats = {
    applications: {
      total: applications.length,
      byCategory: {} as Record<string, number>,
    },
    policies: {
      total: policies.length,
      byStatus: {} as Record<string, number>,
      byAction: {} as Record<string, number>,
    },
  };

  // Count applications by category
  applications.forEach((app) => {
    stats.applications.byCategory[app.category] =
      (stats.applications.byCategory[app.category] || 0) + 1;
  });

  // Count policies by status
  policies.forEach((policy) => {
    stats.policies.byStatus[policy.status] =
      (stats.policies.byStatus[policy.status] || 0) + 1;
    stats.policies.byAction[policy.action] =
      (stats.policies.byAction[policy.action] || 0) + 1;
  });

  return stats;
};

/**
 * Hook for React to initialize sample data on app startup
 * Usage: useEffect(() => { initializeSampleDataOnStartup() }, [])
 */
export const initializeSampleDataOnStartup = async (): Promise<void> => {
  try {
    // Add a small delay to ensure app is fully initialized
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const result = initializeSampleData();
    
    if (result.success) {
      console.log(
        `✓ Sample data initialized: ${result.applicationsLoaded} apps, ${result.policiesLoaded} policies`
      );
    } else {
      console.error("✗ Failed to initialize sample data");
    }
  } catch (error) {
    console.error("Error during sample data initialization:", error);
  }
};

/**
 * Export sample data as JSON (for debugging/export)
 */
export const exportSampleDataAsJSON = (): {
  applications: Application[];
  policies: PrivacyPolicy[];
  exportedAt: string;
} => {
  return {
    applications: getSampleApplications(),
    policies: getSamplePolicies(),
    exportedAt: new Date().toISOString(),
  };
};

/**
 * Get summary of sample data for display
 */
export const getSampleDataSummary = (): string => {
  const stats = getSampleDataStats();
  
  const appSummary = Object.entries(stats.applications.byCategory)
    .map(([category, count]) => `${category}: ${count}`)
    .join(", ");
  
  const statusSummary = Object.entries(stats.policies.byStatus)
    .map(([status, count]) => `${status}: ${count}`)
    .join(", ");

  return `
SAMPLE DATA LOADED
===================
Applications: ${stats.applications.total} total
  - ${appSummary}

Policies: ${stats.policies.total} total
  - Statuses: ${statusSummary}
  `;
};
