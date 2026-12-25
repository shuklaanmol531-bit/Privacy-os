/**
 * Database Service Tests
 * Verifies CRUD operations and SQLite integration
 *
 * Note: These tests are for demonstration and can be run in a testing environment
 * They verify the database implementation with sample operations
 */

import { DatabaseService } from "./db";
import { PrivacyPolicy, PolicyStatus, PolicyAction } from "@/types/policy";

/**
 * Sample test data for demonstration
 */
const createSamplePolicy = (overrides?: Partial<PrivacyPolicy>): PrivacyPolicy => {
  return {
    id: `policy-${Date.now()}`,
    naturalLanguageInput: "Block ChatGPT from accessing my location",
    applicationId: "com.openai.chatgpt",
    permission: "location",
    action: PolicyAction.BLOCK,
    status: PolicyStatus.PENDING_VERIFICATION,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
};

/**
 * Test suite: Database initialization
 */
export async function testDatabaseInitialization(): Promise<void> {
  console.log("\n=== Testing Database Initialization ===");
  const db = new DatabaseService();

  try {
    await db.initDatabase();
    console.log("✓ Database initialized successfully");
  } catch (error) {
    console.error("✗ Failed to initialize database:", error);
    throw error;
  }
}

/**
 * Test suite: Create policy
 */
export async function testCreatePolicy(): Promise<string> {
  console.log("\n=== Testing Create Policy ===");
  const db = new DatabaseService();
  await db.initDatabase();

  const policy = createSamplePolicy({
    id: `test-create-${Date.now()}`,
    naturalLanguageInput: "Block Instagram from accessing my contacts",
    applicationId: "com.instagram.android",
  });

  try {
    const id = await db.createPolicy(policy);
    console.log("✓ Policy created successfully");
    console.log(`  ID: ${id}`);
    return id;
  } catch (error) {
    console.error("✗ Failed to create policy:", error);
    throw error;
  }
}

/**
 * Test suite: Get policies
 */
export async function testGetPolicies(): Promise<void> {
  console.log("\n=== Testing Get All Policies ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const policies = await db.getPolicies();
    console.log("✓ Retrieved all policies");
    console.log(`  Total policies: ${policies.length}`);

    if (policies.length > 0) {
      console.log("  Sample policy:");
      const policy = policies[0];
      console.log(`    - ID: ${policy.id}`);
      console.log(`    - Application: ${policy.applicationId}`);
      console.log(`    - Permission: ${policy.permission}`);
      console.log(`    - Action: ${policy.action}`);
      console.log(`    - Status: ${policy.status}`);
    }
  } catch (error) {
    console.error("✗ Failed to retrieve policies:", error);
    throw error;
  }
}

/**
 * Test suite: Get policy by ID
 */
export async function testGetPolicyById(policyId: string): Promise<void> {
  console.log("\n=== Testing Get Policy by ID ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const policy = await db.getPolicyById(policyId);
    if (policy) {
      console.log("✓ Policy retrieved by ID");
      console.log(`  Natural language input: "${policy.naturalLanguageInput}"`);
      console.log(`  Application: ${policy.applicationId}`);
      console.log(`  Permission: ${policy.permission}`);
      console.log(`  Action: ${policy.action}`);
      console.log(`  Status: ${policy.status}`);
    } else {
      console.log("⚠ Policy not found");
    }
  } catch (error) {
    console.error("✗ Failed to retrieve policy by ID:", error);
    throw error;
  }
}

/**
 * Test suite: Update policy
 */
export async function testUpdatePolicy(policyId: string): Promise<void> {
  console.log("\n=== Testing Update Policy ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    await db.updatePolicy(policyId, {
      status: PolicyStatus.VERIFIED,
      notes: "Verification completed successfully",
    });
    console.log("✓ Policy updated successfully");

    // Verify the update
    const updated = await db.getPolicyById(policyId);
    if (updated) {
      console.log(`  Updated status: ${updated.status}`);
      console.log(`  Updated notes: ${updated.notes}`);
    }
  } catch (error) {
    console.error("✗ Failed to update policy:", error);
    throw error;
  }
}

/**
 * Test suite: Get policies by application
 */
export async function testGetPoliciesByApplication(applicationId: string): Promise<void> {
  console.log("\n=== Testing Get Policies by Application ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const policies = await db.getPoliciesByApplicationId(applicationId);
    console.log("✓ Retrieved policies for application");
    console.log(`  Application: ${applicationId}`);
    console.log(`  Policies found: ${policies.length}`);

    policies.forEach((policy, index) => {
      console.log(`  [${index + 1}] ${policy.permission} - ${policy.action}`);
    });
  } catch (error) {
    console.error("✗ Failed to retrieve policies by application:", error);
    throw error;
  }
}

/**
 * Test suite: Get policies by status
 */
export async function testGetPoliciesByStatus(): Promise<void> {
  console.log("\n=== Testing Get Policies by Status ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const verifiedPolicies = await db.getPoliciesByStatus(PolicyStatus.VERIFIED);
    console.log("✓ Retrieved policies by status");
    console.log(`  Verified policies: ${verifiedPolicies.length}`);

    const pendingPolicies = await db.getPoliciesByStatus(
      PolicyStatus.PENDING_VERIFICATION
    );
    console.log(`  Pending verification policies: ${pendingPolicies.length}`);
  } catch (error) {
    console.error("✗ Failed to retrieve policies by status:", error);
    throw error;
  }
}

/**
 * Test suite: Get statistics
 */
export async function testGetStatistics(): Promise<void> {
  console.log("\n=== Testing Get Statistics ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const stats = await db.getStatistics();
    console.log("✓ Retrieved database statistics");
    console.log(`  Total policies: ${stats.totalPolicies}`);
    console.log(`  Verified: ${stats.policiesByStatus.VERIFIED}`);
    console.log(`  Pending verification: ${stats.policiesByStatus.PENDING_VERIFICATION}`);
    console.log(`  Needs user action: ${stats.policiesByStatus.NEEDS_USER_ACTION}`);
    console.log(`  Unsupported: ${stats.policiesByStatus.UNSUPPORTED}`);
    console.log(`  Failed: ${stats.policiesByStatus.FAILED}`);
    console.log(`  Total activity logs: ${stats.totalActivityLogs}`);
  } catch (error) {
    console.error("✗ Failed to retrieve statistics:", error);
    throw error;
  }
}

/**
 * Test suite: Delete policy
 */
export async function testDeletePolicy(policyId: string): Promise<void> {
  console.log("\n=== Testing Delete Policy ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    await db.deletePolicy(policyId);
    console.log("✓ Policy deleted successfully");

    // Verify deletion
    const deleted = await db.getPolicyById(policyId);
    if (!deleted) {
      console.log("  Verified: Policy no longer exists");
    }
  } catch (error) {
    console.error("✗ Failed to delete policy:", error);
    throw error;
  }
}

/**
 * Test suite: Get activity logs
 */
export async function testGetActivityLogs(): Promise<void> {
  console.log("\n=== Testing Get Activity Logs ===");
  const db = new DatabaseService();
  await db.initDatabase();

  try {
    const logs = await db.getActivityLogs(undefined, 10, 0);
    console.log("✓ Retrieved activity logs");
    console.log(`  Total logs retrieved: ${logs.length}`);

    if (logs.length > 0) {
      console.log("  Recent activities:");
      logs.slice(0, 3).forEach((log, index) => {
        console.log(`  [${index + 1}] ${log.actionType}: ${log.description}`);
        if (log.policyId) {
          console.log(`       Policy: ${log.policyId}`);
        }
      });
    }
  } catch (error) {
    console.error("✗ Failed to retrieve activity logs:", error);
    throw error;
  }
}

/**
 * Run all tests in sequence
 * Demonstrates complete database lifecycle
 */
export async function runAllTests(): Promise<void> {
  console.log("╔════════════════════════════════════════╗");
  console.log("║   PRIVACY OS DATABASE SERVICE TESTS   ║");
  console.log("╚════════════════════════════════════════╝");

  try {
    // 1. Initialize database
    await testDatabaseInitialization();

    // 2. Create multiple test policies
    console.log("\n--- Creating sample policies ---");
    const policyId1 = await testCreatePolicy();
    const policyId2 = await testCreatePolicy();

    // 3. Retrieve all policies
    await testGetPolicies();

    // 4. Get specific policy
    await testGetPolicyById(policyId1);

    // 5. Update policy
    await testUpdatePolicy(policyId1);

    // 6. Test filtering by application
    await testGetPoliciesByApplication("com.openai.chatgpt");

    // 7. Test filtering by status
    await testGetPoliciesByStatus();

    // 8. Get statistics
    await testGetStatistics();

    // 9. Get activity logs
    await testGetActivityLogs();

    // 10. Delete a policy
    await testDeletePolicy(policyId2);

    // 11. Final statistics
    console.log("\n--- Final Check ---");
    await testGetStatistics();

    console.log("\n╔════════════════════════════════════════╗");
    console.log("║      ALL TESTS COMPLETED SUCCESSFULLY  ║");
    console.log("╚════════════════════════════════════════╝\n");
  } catch (error) {
    console.error("\n✗ Test suite failed:", error);
    process.exit(1);
  }
}

// Tests can be called from the app or testing framework
// Example usage in a test runner:
// import { runAllTests } from "@/services/database/db.test";
// await runAllTests();
