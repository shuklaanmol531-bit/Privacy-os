# Database Service Quick Start Guide

## Import the Service

```typescript
import { databaseService } from "@/services/database";
```

## Initialize Database (Once at App Startup)

```typescript
// In your app layout or root component
import { useEffect } from "react";
import { databaseService } from "@/services/database";

export default function RootLayout() {
  useEffect(() => {
    const initDb = async () => {
      try {
        await databaseService.initDatabase();
        console.log("Database initialized successfully");
      } catch (error) {
        console.error("Failed to initialize database:", error);
      }
    };
    
    initDb();
  }, []);

  return (
    // ... app content
  );
}
```

## Create a Policy

```typescript
import { PrivacyPolicy, PolicyStatus, PolicyAction } from "@/types/policy";

const policy: PrivacyPolicy = {
  id: `policy-${Date.now()}`,
  naturalLanguageInput: "Block ChatGPT from accessing my location",
  applicationId: "com.openai.chatgpt",
  permission: "location",
  action: PolicyAction.BLOCK,
  status: PolicyStatus.PENDING_VERIFICATION,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const policyId = await databaseService.createPolicy(policy);
console.log(`Policy created: ${policyId}`);
```

## Get All Policies

```typescript
const policies = await databaseService.getPolicies();
console.log(`Total policies: ${policies.length}`);
policies.forEach(p => {
  console.log(`${p.applicationId}: ${p.permission} - ${p.action}`);
});
```

## Get Single Policy

```typescript
const policy = await databaseService.getPolicyById("policy-123");
if (policy) {
  console.log(`Found: ${policy.naturalLanguageInput}`);
}
```

## Filter Policies

```typescript
// By Application
const chatgptPolicies = await databaseService.getPoliciesByApplicationId("com.openai.chatgpt");

// By Status
const verifiedPolicies = await databaseService.getPoliciesByStatus(PolicyStatus.VERIFIED);
```

## Update a Policy

```typescript
await databaseService.updatePolicy("policy-123", {
  status: PolicyStatus.VERIFIED,
  notes: "Verified and enforced",
});
```

## Delete a Policy

```typescript
await databaseService.deletePolicy("policy-123");
```

## Get Statistics

```typescript
const stats = await databaseService.getStatistics();
console.log(`Total: ${stats.totalPolicies}`);
console.log(`Verified: ${stats.policiesByStatus.VERIFIED}`);
console.log(`Pending: ${stats.policiesByStatus.PENDING_VERIFICATION}`);
```

## Get Activity Logs

```typescript
// Get last 10 activities
const logs = await databaseService.getActivityLogs(undefined, 10, 0);

// Get activities for specific policy
const policyLogs = await databaseService.getActivityLogs("policy-123");

logs.forEach(log => {
  console.log(`[${log.actionType}] ${log.description}`);
});
```

## Complete Example: Policy Manager Screen

```typescript
import { View, FlatList, Text, TouchableOpacity } from "react-native";
import { useEffect, useState } from "react";
import { databaseService } from "@/services/database";
import { PrivacyPolicy, PolicyStatus } from "@/types/policy";

export default function PolicyManagerScreen() {
  const [policies, setPolicies] = useState<PrivacyPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await databaseService.initDatabase();
      const allPolicies = await databaseService.getPolicies();
      setPolicies(allPolicies);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (policyId: string) => {
    try {
      await databaseService.deletePolicy(policyId);
      await loadPolicies(); // Refresh list
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const handleUpdateStatus = async (policyId: string, newStatus: PolicyStatus) => {
    try {
      await databaseService.updatePolicy(policyId, {
        status: newStatus,
      });
      await loadPolicies(); // Refresh list
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    }
  };

  if (loading) {
    return <Text>Loading policies...</Text>;
  }

  if (error) {
    return <Text style={{ color: "red" }}>{error}</Text>;
  }

  return (
    <View className="flex-1 bg-gray-900">
      {policies.length === 0 ? (
        <Text className="text-gray-400 text-center mt-8">No policies created yet</Text>
      ) : (
        <FlatList
          data={policies}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="border-b border-gray-700 p-4">
              <Text className="text-white font-semibold">{item.applicationId}</Text>
              <Text className="text-gray-400">{item.permission}</Text>
              <Text className="text-blue-400">{item.action}</Text>
              <Text className="text-xs text-gray-500">{item.status}</Text>
              
              <View className="flex-row gap-2 mt-2">
                <TouchableOpacity 
                  className="bg-red-600 px-3 py-2 rounded"
                  onPress={() => handleDelete(item.id)}
                >
                  <Text className="text-white text-sm">Delete</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  className="bg-green-600 px-3 py-2 rounded"
                  onPress={() => handleUpdateStatus(item.id, PolicyStatus.VERIFIED)}
                >
                  <Text className="text-white text-sm">Mark Verified</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}
```

## Error Handling Patterns

```typescript
// Pattern 1: Try-catch with logging
try {
  await databaseService.createPolicy(policy);
} catch (error) {
  console.error("Policy creation failed:", error);
  // Show user-friendly error message
}

// Pattern 2: Error boundary wrapper
async function withErrorHandling<T>(
  operation: () => Promise<T>,
  errorMessage: string
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    console.error(errorMessage, error);
    return null;
  }
}

// Usage
const policy = await withErrorHandling(
  () => databaseService.getPolicyById("policy-123"),
  "Failed to fetch policy"
);
```

## Performance Tips

1. **Batch Operations**
   ```typescript
   // ❌ Avoid: Multiple calls in loop
   for (const policy of policies) {
     await databaseService.createPolicy(policy);
   }

   // ✅ Better: Consider batching logic
   const ids = await Promise.all(
     policies.map(p => databaseService.createPolicy(p))
   );
   ```

2. **Pagination for Large Datasets**
   ```typescript
   // Get logs in chunks
   const logs = await databaseService.getActivityLogs(undefined, 50, 0);
   ```

3. **Filtering at Database Level**
   ```typescript
   // ✅ Better: Filter in database
   const verified = await databaseService.getPoliciesByStatus(PolicyStatus.VERIFIED);

   // ❌ Avoid: Fetch all and filter in JS
   const all = await databaseService.getPolicies();
   const verified = all.filter(p => p.status === PolicyStatus.VERIFIED);
   ```

## Common Patterns

### Form Submission with Policy Creation
```typescript
const handleSubmit = async (formData: { app: string; permission: string; action: string }) => {
  const policy: PrivacyPolicy = {
    id: `policy-${Date.now()}`,
    naturalLanguageInput: formData.app + " " + formData.action,
    applicationId: formData.app,
    permission: formData.permission,
    action: formData.action as PolicyAction,
    status: PolicyStatus.PENDING_VERIFICATION,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    await databaseService.createPolicy(policy);
    // Navigate back or refresh
  } catch (error) {
    // Show error toast
  }
};
```

### Polling for Policy Status Changes
```typescript
const [policyStatus, setPolicyStatus] = useState<PolicyStatus | null>(null);

useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const policy = await databaseService.getPolicyById(policyId);
      if (policy && policy.status !== policyStatus) {
        setPolicyStatus(policy.status);
      }
    } catch (error) {
      console.error("Failed to check policy status:", error);
    }
  }, 5000); // Check every 5 seconds

  return () => clearInterval(interval);
}, [policyId, policyStatus]);
```

## Debugging

```typescript
// Enable detailed logging
const enableDebugLogging = async () => {
  const stats = await databaseService.getStatistics();
  console.log("Database Statistics:", stats);
  
  const logs = await databaseService.getActivityLogs(undefined, 50, 0);
  console.log("Activity Logs:", logs);
};
```

## Migration & Cleanup

```typescript
// Clear all policies (careful - cannot undo!)
await databaseService.clearAllPolicies();

// Close database on app shutdown
onAppExit(async () => {
  await databaseService.closeDatabase();
});
```

---

**For detailed documentation, see:** `database-summary.md`
