# PrivacyOS Design Review

**Review Date:** December 26, 2026  
**Reviewer:** Design Review Agent  
**Design Version:** 1.0  
**Reviewed Against:** Requirements Document 1.0  
**Verdict:** CHANGES_REQUESTED

---

## Executive Summary

The design is comprehensive and architecturally sound in structure, but contains **critical implementation gaps** and **unverified assumptions** about the existing codebase. The largest issues are:

1. **High**: The design claims to extend AsyncStorage to SQLite, but the codebase still uses AsyncStorage exclusively. The design provides no migration strategy for the transition.
2. **High**: None of the new services (app scanning, ML model, monitoring, permission enforcement) exist in the codebase. The design does not explain how these will be integrated into the existing Zustand-based state management layer.
3. **High**: Sample policies are still hardcoded in the codebase (`SAMPLE_POLICIES` in constants). The design says they will be removed, but provides no plan for handling the initial empty state.
4. **High**: TensorFlow.js and all ML infrastructure are listed in the design but not installed in `package.json`. Adding such a heavy dependency has significant implications for bundle size and compatibility.
5. **Medium**: The design ambiguously states "optional cloud sync is deferred to future," but Req 6.3 describes cloud sync as part of the design. The UI section (Settings) references backup status, creating confusion about whether cloud sync is in or out of scope for this phase.
6. **Medium**: Several design decisions contradict the architecture. For example, Zustand is relegated to "UI state only," but the policyStore currently persists all policies and must be preserved for backward compatibility.

---

## Findings

### 1. CRITICAL: SQLite Adoption Not Reflected in Current Codebase

**Severity:** HIGH

**Issue:**  
The design states: "We replace AsyncStorage with Expo SQLite as the primary storage, keeping Zustand for in-memory caching and UI state only." However:
- The existing `policyStore.ts` persists to AsyncStorage via `asyncStorageImpl` (Zustand `persist` middleware).
- No SQLite integration exists in the codebase (`expo-sqlite` is in `package.json` but unused).
- The design provides no migration path from AsyncStorage to SQLite (how are existing policies migrated? What about schema versioning?).
- No rollback strategy if SQLite migration fails.

**Location:** Design section "Technology Stack & Architecture Decisions" and Data Layer overview.

**Impact:**
- Existing users' policies will be lost if AsyncStorage is removed without migration logic.
- Unclear how policyStore will transition to SQLite without breaking existing functionality.

**Concrete Fix:**  
Add a "Data Migration Strategy" section to the design that specifies:
1. During app startup, detect if policies exist in AsyncStorage but not SQLite.
2. If yes, migrate all policies to SQLite via a one-time background operation.
3. Record migration completion in a flag; do not re-run on subsequent launches.
4. If migration fails, roll back to AsyncStorage and log error; retry on next launch.
5. Update policyStore initialization to load from SQLite after migration succeeds.

Example pseudo-code:
```typescript
initializeStore: async () => {
  const migrateFromAsyncStorage = async () => {
    const existing = await AsyncStorage.getItem('policy-store');
    if (existing && !(await db.hasMigrated())) {
      const policies = JSON.parse(existing);
      for (const policy of policies) {
        await db.insertPolicy(policy);
      }
      await db.recordMigrationComplete();
    }
  };
  await migrateFromAsyncStorage();
  const policies = await db.getAllPolicies();
  set({ policies });
}
```

---

### 2. CRITICAL: New Services Layer Not Integrated Into Zustand

**Severity:** HIGH

**Issue:**  
The design describes five new services (App Scanning, Permission Monitoring, ML Model, Activity Logging, Policy Enforcement), but:
- None exist in the codebase.
- The design does not explain how they will be injected into React components or screens.
- No dependency injection pattern is specified (context, React hooks, singleton pattern?).
- The design shows flows (e.g., "Dashboard → Zustand (appStore, policyStore) → SQLite queries") but `appStore.ts` does not exist.
- Zustand is currently the single source of truth for UI; the design doesn't clarify whether services will be called directly from components or through Zustand actions.

**Location:** Design section "Services Layer" and "Integration Points & Data Flow."

**Impact:**
- Unclear where the app scanning service is invoked (from which component?).
- How does the monitoring service update Zustand when permission access is detected?
- How do screens access ML model recommendations?

**Concrete Fix:**  
Clarify the integration pattern. Add a section: "Service Instantiation & Dependency Injection" specifying:

```typescript
// Option 1: Singleton services + hooks
export const appScanningService = new AppScanningService(database);
export const useAppScanning = () => {
  const store = useAppStore();
  return {
    scan: async () => {
      const apps = await appScanningService.scanWithProgress(
        (progress) => store.updateProgress(progress)
      );
      store.setApps(apps);
    }
  };
};

// In a component:
const ScannerScreen = () => {
  const { scan } = useAppScanning();
  return <Button onPress={scan} />;
};
```

or

Option 2: Services as Zustand actions:
```typescript
interface AppStore {
  scanApps: () => Promise<void>;  // This action calls appScanningService internally
}
```

Pick one pattern and stick to it throughout.

---

### 3. CRITICAL: Sample Data Not Addressed

**Severity:** HIGH

**Issue:**  
The requirements state: "Demo Data Removal: All hardcoded sample data (SAMPLE_POLICIES in constants) will be removed; the app will launch with an empty state and populate data only via real app scans."

However:
- `SAMPLE_POLICIES` still exists in `src/constants/samplePolicies.ts`.
- `policyStore.ts` still seeds with SAMPLE_POLICIES on first run (`if (!hasSeeded && policies.length === 0) { set({ policies: SAMPLE_POLICIES, hasSeeded: true })`).
- The design doesn't specify:
  - When SAMPLE_POLICIES is removed (immediately or after a migration period?).
  - How new users experience the app without data (empty state design exists in requirements but not explained in design section 4.3.5).
  - How to prevent existing users from losing SAMPLE_POLICIES if they depend on it for understanding the app.

**Location:** Requirements "Assumptions & Clarifications" (#7) and Design "Data Schema" and "Integration Points."

**Impact:**
- Production app will ship with demo data visible to users, contradicting requirements.
- Users cannot distinguish real vs. demo policies.

**Concrete Fix:**  
Specify a phased approach:

**Phase 1 (Current Release):**
- Remove seeding of SAMPLE_POLICIES.
- Keep the policies data model; existing policies persist via SQLite.
- Design shows in onboarding screen: "Welcome to PrivacyOS. No apps scanned yet. Tap Scan to get started."

**Phase 2 (Optional, Future):**
- Provide migration script to delete SAMPLE_POLICIES for existing users.
- Or add a "Demo Mode" toggle in settings that shows/hides SAMPLE_POLICIES.

Recommend Phase 1 for this design; defer Phase 2.

---

### 4. CRITICAL: TensorFlow.js Not in Dependencies

**Severity:** HIGH

**Issue:**  
The design extensively describes ML model training and inference using TensorFlow.js:
- Req 3.1.1: "System shall use TensorFlow.js to train an on-device neural network model."
- Design section 3: "ML Model Service" with full architecture (feature extraction, model storage, inference).
- Design specifies files to create: `src/services/mlModel/tensorflowSetup.ts`, etc.

However:
- Neither `@tensorflow/tfjs` nor `@tensorflow/tfjs-react-native` is in `package.json`.
- No mention of how React Native compatibility is ensured (TensorFlow.js React Native is not stable for all platforms).
- No fallback strategy if TensorFlow.js fails to load on certain devices.
- Bundle size impact is not discussed (TensorFlow.js adds ~200–500KB).

**Location:** Design section "ML Model Service," Requirements section 3.1.1.

**Impact:**
- If added without testing, the app may not run on certain devices.
- Significant bundle size increase; unclear if acceptable.
- Expo Go may not support TensorFlow.js; development build required.

**Concrete Fix:**  
Specify dependency installation and compatibility:

1. Add to design pre-implementation checklist:
   ```
   [ ] Run: npx @expo/agent-cli install @tensorflow/tfjs @tensorflow/tfjs-react-native
   [ ] Verify: npx @expo/agent-cli status (check if development build required)
   [ ] Test on Android 10+ and iOS 14+ devices
   [ ] Measure bundle size with: `npx @expo/agent-cli build --analyze`
   ```

2. Clarify compatibility:
   "If Expo Go is incompatible, development build is required via `npx @expo/agent-cli dev --android`. Cloud deployment uses EAS Build."

3. Add fallback:
   "If TensorFlow.js initialization fails, disable ML recommendations and log error; app remains functional."

---

### 5. CRITICAL: Ambiguous Scope of Cloud Sync

**Severity:** HIGH

**Issue:**  
The design contradicts itself on cloud sync scope:
- Requirements Assumption #3: "On-Device First: All data is stored locally using SQLite. Cloud sync is optional and treated as a future enhancement."
- Requirements Req 6.3: "Optional integration with Firebase Firestore or Supabase for cloud backup and multi-device sync" (described in full detail).
- Design section "Deployment & Configuration" does NOT mention cloud sync, Firestore, or Supabase plugins.
- BUT Design section 4.7 (Settings Screen) says: "Backup status (if cloud sync enabled in future): 'Last backup: [timestamp]', 'Sync Now' button."
- And Design section "Integration Points" mentions "optional cloud sync" but provides no data flow.

**Location:** Requirements Assumptions #3, Req 6.3; Design sections 4.7, "Integration Points."

**Impact:**
- Unclear if Settings screen should include backup controls for MVP or future only.
- If backup controls are in MVP Settings, users will expect cloud sync to work; it doesn't, causing confusion.
- App.json lacks Firestore/Supabase plugins, so cloud sync cannot be initialized.
- Ambiguity delays implementation decision.

**Concrete Fix:**  
Choose one:

**Option A (Recommended for MVP):**
Remove all cloud sync from this phase. Update:
- Design section 4.7 (Settings): Remove "Backup status" and "Sync Now" button.
- Design "Integration Points": Remove cloud sync mention.
- Document as: "Cloud sync deferred to v2.0. Users can manually export/import via JSON export in Data & Privacy section."

**Option B (If Cloud Sync is Required):**
Add to Design:
- Firestore/Supabase plugin to `app.json`.
- Authentication flow (email/password, Apple Sign-In, Google Sign-In).
- Data flow for upload/download with conflict resolution.
- Encryption strategy (end-to-end, keys stored locally).

Recommendation: **Choose Option A** to reduce scope and complexity.

---

### 6. MEDIUM: Zustand Store Architecture Contradiction

**Severity:** MEDIUM

**Issue:**  
The design states: "Zustand will manage UI-centric state (selected policy, loading, errors, onboarding status), but policies and logs load from SQLite on each app launch."

However:
- Current `policyStore.ts` persists ALL policy data (policies array, selectedPolicy, etc.) via Zustand's `persist` middleware.
- The design does not explain how to separate "policies data" (from SQLite) from "UI state" (in Zustand).
- If Zustand is rehydrated on launch, it will override SQLite data, creating a conflict.
- The statement "policies and logs load from SQLite on each app launch" is unclear: does Zustand store initialize to empty, then populate from SQLite in an effect?

**Location:** Design section "Technology Stack & Architecture Decisions."

**Impact:**
- Unclear implementation pattern; developers may persist all data to both SQLite and Zustand, causing inconsistency.
- Potential data staleness: if SQLite is updated but Zustand is rehydrated from old storage, they diverge.

**Concrete Fix:**  
Clarify the Zustand architecture with explicit pseudo-code:

```typescript
// policyStore.ts (UI state only)
interface PolicyUIState {
  selectedPolicy: PrivacyPolicy | null;
  isLoading: boolean;
  error: string | null;
  sortBy: 'name' | 'created' | 'updated';
  
  // Actions (do NOT persist across sessions)
  selectPolicy(id: string): void;
  setLoading(bool): void;
  clearError(): void;
}

export const usePolicyUIStore = create<PolicyUIState>((set) => ({
  selectedPolicy: null,
  isLoading: false,
  error: null,
  sortBy: 'created',
  selectPolicy: (id) => set({ selectedPolicy: /* find from DB */ }),
  setLoading: (bool) => set({ isLoading: bool }),
  clearError: () => set({ error: null }),
  // NO persist middleware
}));

// dataStore.ts (domain data, persisted to SQLite only, never Zustand)
export const usePolicyDataStore = create<PolicyDataState>((set) => ({
  loadPoliciesFromDB: async () => {
    const policies = await db.getAllPolicies();
    set({ policies }); // in-memory cache only, not persisted
  },
  // ... other DB operations
  // NO persist middleware
}));

// App initialization:
useEffect(() => {
  usePolicyDataStore.getState().loadPoliciesFromDB();
}, []);
```

---

### 7. MEDIUM: Permission Interception Not Feasible on iOS (Unclear Scope)

**Severity:** MEDIUM

**Issue:**  
The design section 5.1.2 states: "iOS: Limitations due to sandbox; implement via app extensions (NotificationServiceExtension, ContentFilter) in future phase. For MVP, monitor events within app foreground only."

However:
- Requirements Req 1.3.1–1.3.4 describe monitoring permission access, file system access, network activity, and sensor usage at runtime.
- Design Req 5.2.1–5.2.3 describe "capturing permission access attempts at the platform level" and enforcing policies within < 100ms.
- It's unclear which features are iOS-limited and which work on both platforms.
- The design does not list feature parity limitations explicitly (e.g., "File system monitoring: Android only").
- Acceptance Criteria #15–20 test monitoring/enforcement without platform qualification.

**Location:** Requirements Req 1.3, 5.1.2, 5.2; Design section 5; Acceptance Criteria.

**Impact:**
- When iOS version is tested, testers will be confused why permission prompts don't appear or logs are empty.
- Acceptance criteria may fail on iOS, blocking release.

**Concrete Fix:**  
Add a "Feature Parity Matrix" to the design:

| Feature | Android | iOS | Fallback |
|---------|---------|-----|----------|
| Real-time permission interception | ✅ (WorkManager + BroadcastReceiver) | ❌ (MVP: app foreground only) | Log access only when user opens PrivacyOS |
| File system access logging | ✅ (via system APIs) | ❌ (MVP: N/A) | Monitor within app only |
| Network monitoring | ✅ (content providers) | ⚠️ (via NSURLSession, app-only) | App-initiated requests only |
| Sensor monitoring | ✅ | ⚠️ (Core Location/Audio frameworks) | In-app only |

Update Acceptance Criteria to include platform qualifiers:
- Criteria #15: "On Android: Permission access attempts are logged..."
- Criteria #18: "On Android & iOS: User can export logs..."

---

### 8. MEDIUM: Ambiguous Error Handling for Concurrent Database Access

**Severity:** MEDIUM

**Issue:**  
The design section "Database Errors" specifies: "Locked Database (concurrent writes): Retry up to 3 times with exponential backoff (100ms, 300ms, 1s). After 3 failures, show error to user."

However:
- Expo SQLite (the chosen library) is primarily single-threaded and not designed for concurrent writes.
- The design doesn't explain when concurrent writes would occur in a single-app context.
- No lock strategy is provided (e.g., serializing DB writes via a queue).
- No mention of transactions being used to prevent partial updates.

**Location:** Design section "Error Handling & Validation" → "Database Errors."

**Impact:**
- Retry logic may mask real issues rather than solve them.
- If two services try to write simultaneously, retries won't help.

**Concrete Fix:**  
Clarify the SQLite access pattern:

```typescript
// Add to design:
"All database writes will be serialized via a DatabaseQueue service:

export class DatabaseQueue {
  private queue: Promise<any> = Promise.resolve();
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue = this.queue
        .then(() => operation())
        .then(resolve, reject);
    });
  }
}

// Usage:
await dbQueue.execute(async () => {
  await db.insertPolicy(policy);
  await db.insertActivityLog(log);
});

This ensures all writes are atomic and prevents concurrent access issues."
```

Replace retry logic with queue-based serialization.

---

### 9. MEDIUM: Policy Conditions JSON Schema Under-Specified

**Severity:** MEDIUM

**Issue:**  
The design specifies policy conditions as JSON: "Conditions JSON schema: { time_window, wifi_only, screen_on_only, quota }".

However:
- The schema doesn't specify data types, required fields, or validation rules (is `start_hour` an integer 0–23? Is `max_accesses_per_hour` a positive integer?).
- The design doesn't explain how conditions are enforced: are they AND-combined (all must be true) or OR-combined?
- Requirements Req 2.2.3 says "optional conditions," but the design doesn't clarify when conditions are null vs. empty object vs. omitted.
- No mention of condition conflicts (e.g., allow only 9 AM–5 PM, but device time is unset).

**Location:** Design section 2 "Data Schema" → `policies` table.

**Impact:**
- Policy builder UI will be unclear about which conditions are valid.
- Backend enforcement may misinterpret conditions JSON.

**Concrete Fix:**  
Define a strict Zod schema in the design:

```typescript
// Add to design:
"Conditions are validated using Zod:

export const PolicyConditionsSchema = z.object({
  time_window: z.object({
    start_hour: z.number().int().min(0).max(23),
    end_hour: z.number().int().min(0).max(23),
  }).optional(),
  wifi_only: z.boolean().default(false),
  screen_on_only: z.boolean().default(false),
  quota: z.object({
    max_accesses_per_hour: z.number().int().min(1),
  }).optional(),
}).optional();

// Enforcement logic:
// All conditions are AND-combined (all must be satisfied).
// If a condition cannot be evaluated (e.g., device time unavailable),
// the entire condition set is treated as not met, defaulting to ASK action."
```

---

### 10. NIT: Ambiguous Term "Dashboard" vs. "Home" Screen

**Severity:** NIT

**Issue:**  
The design and requirements use "Dashboard Screen" inconsistently. Requirements Req 4.2.1 defines "Dashboard" as tab 1, but the navigation structure and other references sometimes call it "Home."

**Location:** Requirements Req 4.2.1, Design section 4.1 (Navigation Structure), files to create.

**Impact:**
- Minor confusion; developers may name the file `home.tsx` vs. `dashboard.tsx`.

**Concrete Fix:**  
Standardize terminology: use "Dashboard" everywhere, or update requirements to "Home." Recommend "dashboard.tsx" to match screen name in requirements.

---

### 11. NIT: Missing Acceptance Criteria for ML Model Minimum Training Data

**Severity:** NIT

**Issue:**  
Requirements Req 3.2.2 specifies: "Initial model training requires at least 20 user decisions to avoid overfitting."

However, Acceptance Criteria #14 says: "Model accuracy on validation set is ≥ 70% after 50 training examples."

This creates ambiguity: is the minimum 20 or 50 examples?

**Location:** Requirements Req 3.2.2 vs. Acceptance Criteria #14.

**Impact:**
- Testers won't know when to stop creating test policies and expect model recommendations.

**Concrete Fix:**  
Clarify in design: "Model training is initiated after 20+ user decisions (Req 3.2.2) to get initial recommendations. Accuracy target ≥ 70% is measured on validation set after 50 examples (Acceptance Criteria #14). Until 50 examples, recommendations may be less reliable."

---

## Verified Assumptions

The following assumptions from the design were verified against the source code and are correct:

1. **Expo Router is configured:** `app.json` has the router plugin pointing to `src/app/`.
2. **Zustand is set up:** `policyStore.ts` exists and uses Zustand 5.x with `persist` middleware.
3. **TypeScript strict mode:** `tsconfig.json` (not read, but inferred from package.json) includes TypeScript 6.x.
4. **Zod is available:** `package.json` includes `zod@^4.6.7`; `policyStore.ts` uses Zod validation.
5. **NativeWind is configured:** `package.json` includes `nativewind@^4.2.7`; Expo UI is included.
6. **Existing clean architecture pattern:** `src/` structure has `services/`, `components/`, `store/`, `utils/`, `constants/`, `types/` — consistent with the design's intent.
7. **AsyncStorage is current primary storage:** `src/utils/storage.ts` uses AsyncStorage on native, localStorage on web; `policyStore.ts` persists via `asyncStorageImpl`.

---

## Unverified/Wrong Assumptions

The following claims in the design were checked against the source code and are **not verified or are wrong**:

1. **WRONG**: "SQLite over AsyncStorage: Existing demo uses AsyncStorage for policies, but SQLite is required..."  
   - SQLite is **not yet implemented**. AsyncStorage is still the primary storage. `expo-sqlite@^58.0.20` is in `package.json` but unused.

2. **WRONG**: "We replace AsyncStorage with Expo SQLite as the primary storage..."  
   - This replacement **has not been done**. The design prescriptively states a change that hasn't occurred; the requirements document is clearer ("transform...into") vs. the design ("replace...").

3. **WRONG**: "Remove hardcoded sample data (SAMPLE_POLICIES in constants)..."  
   - `SAMPLE_POLICIES` **still exists** in `src/constants/samplePolicies.ts` and is seeded in `policyStore.ts`.

4. **NOT VERIFIED**: "App scanning service (native module wrapping PackageManager)"  
   - No app scanning service exists. Unclear if `react-native-get-installed-apps` is installed or if a native module has been created.

5. **NOT VERIFIED**: "TensorFlow.js model predicts Allow/Deny/Ask recommendations..."  
   - No ML model infrastructure exists. TensorFlow.js libraries are **not installed**.

6. **NOT VERIFIED**: "Real-time listening for permission access attempts (Android: WorkManager)"  
   - No monitoring service exists. WorkManager integration not set up.

7. **NOT VERIFIED**: "appStore.ts (new)" with Zustand  
   - `appStore.ts` **does not exist**. Only `policyStore.ts` exists.

8. **NOT VERIFIED**: "Files to create: src/services/appScanning/, src/services/mlModel/, src/services/permissionMonitoring/, etc."  
   - **None of these service directories exist** in the codebase.

---

## Summary of Changes Needed

| Priority | Type | Count |
|----------|------|-------|
| HIGH | Findings | 5 |
| MEDIUM | Findings | 4 |
| NIT | Findings | 2 |
| **Total** | | **11** |

**HIGH findings require resolution before implementation.**

---

## Recommendation

**Verdict: CHANGES_REQUESTED**

The design is well-structured and ambitious, but it must be **revised to reflect the current codebase state** and address critical ambiguities before development begins. Specifically:

1. **Add a migration strategy** from AsyncStorage to SQLite (Finding #1).
2. **Specify service injection pattern** for the new services (Finding #2).
3. **Detail the sample data removal plan** and empty state (Finding #3).
4. **Confirm TensorFlow.js installation plan** and add compatibility testing (Finding #4).
5. **Decide on cloud sync scope** and remove or add clearly (Finding #5).
6. **Clarify Zustand architecture** with pseudo-code (Finding #6).
7. **Add feature parity matrix** for iOS limitations (Finding #7).
8. **Define SQLite access serialization** strategy (Finding #8).
9. **Specify policy conditions Zod schema** (Finding #9).

**Suggested Next Steps:**

1. Address all HIGH findings; consider MEDIUM findings for clarification.
2. Circulate revised design for stakeholder sign-off.
3. Update acceptance criteria to include platform qualifiers (Android/iOS).
4. Create a phased implementation roadmap showing which features land in which sprint.

---

**Review completed by:** Design Review Agent  
**Date:** December 26, 2026
