# PrivacyOS: Technical Design Document

**Version:** 1.0  
**Date:** December 26, 2026  
**Status:** Ready for Implementation  
**Scope:** Production-grade privacy management system with real app scanning, ML policy learning, Material Design 3 UI, real-time monitoring, and on-device SQLite storage.

---

## Overview

This design transforms PrivacyOS from a demo app with static sample data into a fully functional privacy management system. The system will operate across four major layers: (1) **Data Layer** — SQLite persistence with app metadata, policies, activity logs, and ML training data; (2) **Services Layer** — app scanning, permission extraction, ML inference, real-time monitoring, and policy enforcement; (3) **State Management Layer** — Zustand store with Zod validation; (4) **UI Layer** — 5 professional Material Design 3 screens with smooth navigation and animations using Expo Router and NativeWind.

The app will scan installed applications in real-time, extract dangerous and normal permissions, train a TensorFlow.js neural network to learn user privacy preferences from policy decisions, monitor permission access attempts at runtime, and enforce policies through user prompts or automatic allow/deny actions. All data remains on-device using encrypted SQLite; optional cloud sync is deferred to a future phase. The design maintains the existing clean architecture patterns and extends them to support the new subsystems.

---

## Technology Stack & Architecture Decisions

### Core Stack
- **Framework:** React Native 0.88 with Expo 58
- **Navigation:** Expo Router (file-based routing in `src/app/`)
- **State Management:** Zustand 5.x with async middleware
- **Data Validation:** Zod 4.x for runtime schema validation
- **Local Storage:** Expo SQLite (expo-sqlite 58.0.20) for persistent data
- **Styling:** NativeWind 4.x (Tailwind CSS for React Native) + @expo/ui components
- **ML:** TensorFlow.js (via react-native compatible packages)
- **Async Operations:** React hooks + background services (WorkManager on Android)

### Architecture Pattern: Clean Separation of Concerns

```
┌─────────────────────────────────────────────────────────┐
│  UI Layer (Screens: Dashboard, Scanner, Policies, etc)  │
│  ├─ src/app/(tabs)/*.tsx                               │
│  └─ src/app/_layout.tsx (navigation)                   │
├─────────────────────────────────────────────────────────┤
│  State Management (Zustand Store)                       │
│  ├─ src/store/policyStore.ts                           │
│  └─ src/store/appStore.ts (new)                        │
├─────────────────────────────────────────────────────────┤
│  Services Layer (Business Logic)                        │
│  ├─ App Scanning (native module)                       │
│  ├─ Permission Extraction                              │
│  ├─ ML Model Training & Inference                      │
│  ├─ Activity Logging                                   │
│  ├─ Policy Enforcement                                 │
│  └─ Real-Time Monitoring (WorkManager)                 │
├─────────────────────────────────────────────────────────┤
│  Data Layer (SQLite)                                   │
│  ├─ src/services/database/db.ts (DAO layer)           │
│  ├─ src/services/database/schema.ts (migrations)      │
│  └─ Encrypted database file at app-managed location   │
└─────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**

1. **SQLite over AsyncStorage:** Existing demo uses AsyncStorage for policies, but SQLite is required for:
   - Complex queries (filtering activity logs, policy lookups by app+permission)
   - Scalability (50,000+ activity log entries)
   - Transactions (atomic scan + policy creation)
   - Encryption at rest via platform APIs
   
   We replace AsyncStorage with Expo SQLite as the primary storage, keeping Zustand for in-memory caching and UI state only.

2. **Zustand as UI State Only:** Zustand will manage UI-centric state (selected policy, loading, errors, onboarding status), but policies and logs load from SQLite on each app launch. This prevents memory bloat and ensures data consistency.

3. **Modular Services:** App scanning, ML training, and monitoring are separate services injected into screens via context or Zustand, allowing easy testing and swapping implementations (e.g., mock scanner for iOS during development).

4. **TypeScript Strict Mode:** Already configured; all types are explicit, no implicit `any`.

---

## Data Schema (SQLite)

### Tables

#### 1. `apps` table
Stores metadata about scanned and monitored applications.

```sql
CREATE TABLE apps (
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
CREATE INDEX idx_apps_package_id ON apps(package_id);
CREATE INDEX idx_apps_category ON apps(category);
```

**Fields:**
- `id`: Unique identifier (UUID or timestamp-based)
- `package_id`: Android package name or iOS bundle ID (platform-specific, stored with platform prefix)
- `app_name`: Display name
- `icon`: App icon (stored as Base64-encoded PNG/JPEG or null; retrieved from app metadata)
- `version`: App version string
- `installer_source`: "play_store", "app_store", "sideloaded", etc.
- `category`: App category (social, productivity, games, system, utilities, etc.)
- `is_system_app`: Boolean flag for system apps
- `scanned_at`: Timestamp of last scan
- `first_seen`, `last_seen`: Timestamps for activity tracking

#### 2. `permissions` table
Stores permission metadata (read-only, populated during initialization).

```sql
CREATE TABLE permissions (
  id TEXT PRIMARY KEY,
  permission_name TEXT NOT NULL UNIQUE,
  permission_category TEXT NOT NULL,
  is_dangerous BOOLEAN NOT NULL,
  description TEXT,
  platform TEXT
);
CREATE INDEX idx_permissions_category ON permissions(permission_category);
CREATE INDEX idx_permissions_is_dangerous ON permissions(is_dangerous);
```

**Fields:**
- `id`: Unique ID
- `permission_name`: Canonical permission name (e.g., "android.permission.ACCESS_FINE_LOCATION")
- `permission_category`: Grouped category (location, camera, contacts, storage, calendar, microphone, sensor, etc.)
- `is_dangerous`: Boolean (true for dangerous permissions per Android permissions model)
- `description`: User-friendly description
- `platform`: "android", "ios", or "both"

#### 3. `app_permissions` table
Junction table: maps apps to their requested/granted permissions.

```sql
CREATE TABLE app_permissions (
  id TEXT PRIMARY KEY,
  app_id TEXT NOT NULL,
  permission_id TEXT NOT NULL,
  is_granted BOOLEAN,
  requested_at INTEGER NOT NULL,
  FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id),
  UNIQUE(app_id, permission_id)
);
CREATE INDEX idx_app_permissions_app_id ON app_permissions(app_id);
CREATE INDEX idx_app_permissions_permission_id ON app_permissions(permission_id);
```

#### 4. `policies` table
User-defined privacy policies (replaces Zustand persistence).

```sql
CREATE TABLE policies (
  id TEXT PRIMARY KEY,
  app_id TEXT NOT NULL,
  permission_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('ALLOW', 'DENY', 'ASK', 'ASK_ONCE')),
  conditions JSON,
  ml_confidence REAL DEFAULT 0.0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id),
  UNIQUE(app_id, permission_id)
);
CREATE INDEX idx_policies_app_id ON policies(app_id);
CREATE INDEX idx_policies_permission_id ON policies(permission_id);
CREATE INDEX idx_policies_updated_at ON policies(updated_at);
```

**Conditions JSON schema:**
```json
{
  "time_window": {"start_hour": 9, "end_hour": 17},
  "wifi_only": false,
  "screen_on_only": false,
  "quota": {"max_accesses_per_hour": 10}
}
```

#### 5. `activity_logs` table
Permission access attempts and policy enforcement events (append-only log).

```sql
CREATE TABLE activity_logs (
  id TEXT PRIMARY KEY,
  app_id TEXT NOT NULL,
  permission_id TEXT NOT NULL,
  action_taken TEXT NOT NULL CHECK(action_taken IN ('GRANTED', 'DENIED', 'PROMPTED', 'OVERRIDDEN')),
  timestamp INTEGER NOT NULL,
  context JSON,
  policy_id TEXT,
  FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE SET NULL,
  FOREIGN KEY (permission_id) REFERENCES permissions(id),
  FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE SET NULL
);
CREATE INDEX idx_activity_logs_app_id ON activity_logs(app_id);
CREATE INDEX idx_activity_logs_permission_id ON activity_logs(permission_id);
CREATE INDEX idx_activity_logs_timestamp ON activity_logs(timestamp);
```

**Context JSON schema:**
```json
{
  "is_screen_on": true,
  "is_on_wifi": false,
  "signal_strength": -65,
  "battery_percentage": 75,
  "time_of_day": "14:30"
}
```

Retention policy: Logs older than 30 days are archived/deleted via background job.

#### 6. `ml_training_data` table
Stores training examples for ML model retraining.

```sql
CREATE TABLE ml_training_data (
  id TEXT PRIMARY KEY,
  app_id TEXT NOT NULL,
  permission_id TEXT NOT NULL,
  user_decision TEXT NOT NULL CHECK(user_decision IN ('ALLOW', 'DENY', 'ASK')),
  features JSON NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id)
);
CREATE INDEX idx_ml_training_data_created_at ON ml_training_data(created_at);
```

**Features JSON schema:**
```json
{
  "app_category": "social",
  "permissions_requested": 4,
  "publisher_id": "hash_of_publisher",
  "previous_decisions_count": 5,
  "allow_ratio_for_permission": 0.6,
  "time_of_day": "afternoon",
  "is_on_wifi": false,
  "app_install_age_days": 180
}
```

#### 7. `model_versions` table (optional)
Stores ML model snapshots for rollback.

```sql
CREATE TABLE model_versions (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL UNIQUE,
  model_data BLOB NOT NULL,
  created_at INTEGER NOT NULL,
  training_examples_count INTEGER NOT NULL,
  validation_accuracy REAL,
  is_active BOOLEAN DEFAULT 0
);
```

---

## Services Layer

### 1. App Scanning Service

**File:** `src/services/appScanning/`

**Responsibilities:**
- Query installed apps using platform-specific APIs
- Extract app metadata (name, package ID, icon, version, installer)
- Categorize apps
- Extract declared and dangerous permissions for each app
- Handle errors and permission failures gracefully

**Key Functions:**

```typescript
interface InstalledApp {
  id: string;
  packageId: string; // com.package.name
  name: string;
  icon: string; // base64 or null
  version: string;
  installerSource: string;
  category: AppCategory;
  isSystemApp: boolean;
}

interface AppScanningService {
  // Scan and return list of installed apps
  scanInstalledApps(): Promise<InstalledApp[]>;
  
  // Get permissions for a specific app
  getAppPermissions(packageId: string): Promise<Permission[]>;
  
  // Category detection (heuristic or predefined mapping)
  categorizeApp(app: InstalledApp): AppCategory;
  
  // Error handling with retry logic
  scanWithProgress(onProgress: (count: number) => void): Promise<InstalledApp[]>;
}
```

**Implementation Details:**

- **Android:** Use `react-native-get-installed-apps` or native module wrapping `PackageManager.getInstalledApplications()`.
- **iOS:** Use native `LSApplicationWorkspace` APIs via native bridge. Note: iOS app enumeration is limited due to sandbox; fallback to in-app installed apps tracking.
- **Icons:** Extract icons asynchronously in batches (defer rendering), cache as Base64.
- **Permissions:** Parse `AndroidManifest.xml` on Android; on iOS, extract from `Info.plist`.
- **Progress Callback:** Emit progress every 2–3 apps scanned, update Zustand store to trigger UI re-render.
- **Error Handling:**
  - App installed/uninstalled during scan: Continue with others, retry at end.
  - Insufficient permissions: Show prompt, link to Settings, skip that app.
  - Timeout: Default to no permissions if app info unavailable.

**Performance Targets:** < 5 seconds for 50 apps.

### 2. Permission Monitoring Service

**File:** `src/services/permissionMonitoring/`

**Responsibilities:**
- Real-time listening for permission access attempts
- Cross-reference with policies and ML model
- Enforce policy actions
- Log access attempts
- Handle user prompts

**Key Functions:**

```typescript
interface PermissionAccessEvent {
  appId: string;
  permission: string;
  timestamp: number;
  context: ActivityContext;
}

interface PermissionMonitoringService {
  // Start monitoring (Android: WorkManager, iOS: app foreground only)
  startMonitoring(): Promise<void>;
  
  // Stop monitoring
  stopMonitoring(): Promise<void>;
  
  // Handle permission request (called by OS or background service)
  handlePermissionRequest(event: PermissionAccessEvent): Promise<PolicyAction>;
  
  // Check if service is running
  isMonitoring(): boolean;
}
```

**Implementation Details:**

- **Android:** Use `WorkManager` for background work + `BroadcastReceiver` for real-time events. Register for `ACTION_PERMISSIONS_CHANGED` broadcasts.
- **iOS:** Foreground-only monitoring via app lifecycle hooks; NSURLSession delegate for network calls; sensor access via Core Location/Audio framework.
- **Policy Lookup:** Query policies table for `(app_id, permission_id)` match.
- **ML Inference:** If policy not found, invoke ML model; use highest-confidence recommendation.
- **Enforcement:**
  - **ALLOW:** Return granted.
  - **DENY:** Return denied; app receives error.
  - **ASK:** Show prompt; user has 10 seconds (timeout defaults to ASK again).
  - **ASK_ONCE:** Prompt once per session; cache decision in memory.
- **Conditional Enforcement:** Check conditions JSON; skip enforcement if conditions not met.
- **Latency Budget:** < 100ms (permission timeout is typically 1 second).

### 3. ML Model Service

**File:** `src/services/mlModel/`

**Responsibilities:**
- Train TensorFlow.js model incrementally
- Store model locally
- Perform inference on permission requests
- Manage model versions and rollback

**Model Architecture:**

```
Input Features (20–30 normalized):
  - app_category (one-hot encoded, e.g., [0,1,0,0,0])
  - permissions_requested (count, normalized)
  - publisher_hash (embedding or one-hot of top publishers)
  - permission_category (one-hot, e.g., location, camera)
  - user_allow_ratio_for_permission (0.0–1.0)
  - previous_decisions_count_for_app (normalized)
  - time_of_day (cyclical encoding: sin/cos of hour)
  - is_on_wifi (0 or 1)
  - app_install_age_days (normalized)
  - device_state_features (battery %, time since unlock, etc.)

Hidden Layer 1: 32 units, ReLU activation
Hidden Layer 2: 16 units, ReLU activation
Output Layer: 3 units (ALLOW, DENY, ASK), Softmax

Total params: ~1,500 (minimal inference cost)
```

**Key Functions:**

```typescript
interface MLModelService {
  // Train model on historical decisions
  train(trainingData: TrainingExample[]): Promise<{ accuracy: number }>;
  
  // Get recommendation for permission request
  predict(features: FeatureVector): Promise<ModelPrediction>;
  
  // Check if model is trained
  isTrained(): boolean;
  
  // Reset model (delete training data, reinitialize)
  reset(): Promise<void>;
  
  // Save model to storage
  saveModel(): Promise<void>;
  
  // Load model from storage
  loadModel(): Promise<void>;
  
  // Retrain periodically (async, non-blocking)
  retrainInBackground(): Promise<void>;
}

interface ModelPrediction {
  recommendation: 'ALLOW' | 'DENY' | 'ASK';
  confidence: number; // 0.0–1.0
  scores: { ALLOW: number; DENY: number; ASK: number };
}
```

**Implementation Details:**

- **TensorFlow.js Setup:** Use `@tensorflow/tfjs` + `@tensorflow/tfjs-react-native` for React Native compatibility.
- **Training:** Collect training examples (app, permission, user decision, features). Every 5–10 new examples or on-demand, trigger retraining:
  1. Fetch all training data from ML table.
  2. Split: 80% train, 20% validation.
  3. Normalize features using tracked min/max.
  4. Create TF tensors and train for 10–50 epochs.
  5. Compute validation accuracy; if accuracy < 70%, revert to previous model version.
  6. Serialize model to JSON (via `model.save()`), store in `model_versions` table.
- **Inference:** Load model (cached in memory), create feature tensor, call `model.predict()`, get probabilities.
- **Feature Engineering:**
  - App category: One-hot encoding across 10 categories.
  - Permissions: Count of dangerous + normal permissions requested.
  - Publisher: Hash publisher name to index, one-hot encode top 20 publishers.
  - Permission category: One-hot encoding across 8 categories (location, camera, contacts, storage, calendar, microphone, sensor, file).
  - User ratios: Query activity logs for this permission, compute (grants / (grants + denies)).
  - Time of day: Use cyclical encoding: `[sin(2π * hour/24), cos(2π * hour/24)]`.
- **Model Confidence Threshold:** Default 0.8 (adjustable in settings). If confidence < threshold, force ASK action.
- **Retraining Frequency:** Async background task triggered after 5 new decisions; retraining takes ~200–500ms.
- **Model Versioning:** Keep last 10 versions; if new training produces worse validation accuracy, revert.

**Files to Create:**
- `src/services/mlModel/index.ts`: Main service
- `src/services/mlModel/featureExtractor.ts`: Feature engineering
- `src/services/mlModel/modelStorage.ts`: Serialization/deserialization
- `src/services/mlModel/tensorflowSetup.ts`: TensorFlow initialization

### 4. Activity Log Service

**File:** `src/services/activityLog/`

**Responsibilities:**
- Log permission access attempts
- Provide filtered queries for UI
- Archive old logs
- Export logs to CSV/JSON

**Key Functions:**

```typescript
interface ActivityLogService {
  // Log a permission access event
  logPermissionAccess(event: PermissionAccessEvent): Promise<void>;
  
  // Query logs with filters
  getActivityLogs(filters: ActivityFilters): Promise<ActivityLogEntry[]>;
  
  // Export logs
  exportLogs(format: 'csv' | 'json', filters?: ActivityFilters): Promise<string>;
  
  // Clear old logs (retention policy)
  cleanupOldLogs(retentionDays: number): Promise<number>;
}

interface ActivityFilters {
  appId?: string;
  permissionId?: string;
  actionTaken?: 'GRANTED' | 'DENIED' | 'PROMPTED';
  startTime?: number;
  endTime?: number;
  limit?: number;
  offset?: number;
}
```

**Implementation Details:**

- **Logging:** Insert into `activity_logs` table with timestamp and context (screen on, Wi-Fi, battery, etc.).
- **Query Performance:** Use indexed queries; for large result sets (10,000+ entries), paginate with limit/offset.
- **Context Capture:** Determine screen state via React Native's `AppState`, network state via `@react-native-community/netinfo` (if available), or system APIs.
- **Export:** 
  - CSV: Convert logs to comma-separated values, write to Documents folder.
  - JSON: Serialize to JSON array, write to Documents folder.
  - File access via Expo's `expo-file-system` or platform-specific APIs.
- **Cleanup:** Delete logs older than 30 days daily at ~3 AM via WorkManager (Android) or when app launches (iOS).
- **Privacy:** Mask file paths and sensitive data in exports unless explicitly requested by user.

### 5. Policy Enforcement Service

**File:** `src/services/policyEnforcement/`

**Responsibilities:**
- Evaluate policies against permission requests
- Execute policy actions
- Show prompts and handle user responses
- Log enforcement events

**Key Functions:**

```typescript
interface PolicyEnforcementService {
  // Evaluate policy for a permission request
  evaluatePolicy(appId: string, permissionId: string): Promise<PolicyAction>;
  
  // Enforce a policy action
  enforceAction(action: PolicyAction, event: PermissionAccessEvent): Promise<void>;
  
  // Show prompt to user (async, with timeout)
  showPrompt(app: InstalledApp, permission: Permission): Promise<'allow' | 'deny' | 'ask_next_time'>;
}
```

**Implementation Details:**

- **Policy Lookup:** Query `policies` table for exact match `(app_id, permission_id)`. If not found, invoke ML model.
- **Condition Evaluation:** Parse `conditions` JSON, check each condition (time window, Wi-Fi only, quota, etc.); if any condition fails, skip enforcement or change action.
- **High-Frequency Suppression:** Track per-session request counts; if same (app, permission) requested 5+ times in < 1 minute, suppress prompts and default to previous decision.
- **Prompt UI:** Use Material Design 3 dialog:
  ```
  Title: "Permission Request"
  Body: "[App Name] is requesting access to [Permission Type]"
  Context: "[App Name] requested this permission 3 times in the last 24h"
  Buttons: "Allow" | "Deny" | "Ask Next Time"
  Checkbox (optional): "Remember this decision"
  ```
  Timeout: 10 seconds (auto-deny if no response).
- **User Response Handling:**
  - User taps "Allow": Enforce ALLOW, log decision, add to training data.
  - User taps "Deny": Enforce DENY, log decision, add to training data.
  - User taps "Ask Next Time": Do not enforce now, re-prompt next access, log event (no training).
  - Timeout: Default to previous decision or ASK again.

---

## State Management (Zustand)

### App Store

**File:** `src/store/appStore.ts`

Manages app scan results and app list state.

```typescript
interface AppState {
  // Scanned apps list (in-memory)
  apps: InstalledApp[];
  
  // UI state
  isScanning: boolean;
  scanProgress: number; // 0–100
  scanError: string | null;
  selectedApp: InstalledApp | null;
  
  // Filter/sort
  sortBy: 'name' | 'permissions_count' | 'last_scanned';
  filterCategory: string | null;
  searchQuery: string;
  
  // Actions
  startScan(): Promise<void>;
  selectApp(id: string): void;
  clearScan(): void;
  setSortBy(sortBy: string): void;
  setFilter(category: string | null): void;
  setSearchQuery(query: string): void;
}

export const useAppStore = create<AppState>((set) => ({...}));
```

**Key Methods:**

- `startScan()`: 
  1. Set `isScanning = true`.
  2. Call `appScanningService.scanWithProgress()`.
  3. Update progress via callback.
  4. For each app, insert/update in `apps` table.
  5. For each app, extract permissions and insert into `app_permissions` table.
  6. Set `isScanning = false`, clear error.
  
- Error handling: Catch errors, set `scanError`, log to error logger.

### Policy Store (Enhanced)

**File:** `src/store/policyStore.ts`

**Existing structure preserved, with modifications:**

- Remove hardcoded `SAMPLE_POLICIES`.
- Load policies from SQLite on app startup via `initializePolicies()`.
- Keep in-memory cache for quick access, but always sync with database.
- Add methods:
  - `createPolicyFromDecision(app, permission, action)`: Creates policy from user decision in a prompt; triggers ML training.
  - `getPoliciesForApp(appId)`: Query from cache or SQLite.
  - `getRecommendationForPermission(appId, permissionId)`: Call ML model if no policy found.

---

## UI Layer (Material Design 3)

### Navigation Structure

**File:** `src/app/_layout.tsx`

Root layout with Expo Router bottom tab navigation:

```
_layout.tsx (Root)
├── (tabs)
│   ├── _layout.tsx (TabNavigator)
│   ├── dashboard.tsx
│   ├── scanner.tsx
│   ├── policies.tsx
│   ├── activity.tsx
│   └── settings.tsx
├── onboarding.tsx (modal)
├── app-detail.tsx (modal)
└── policy-builder.tsx (modal)
```

**Tab Configuration:**
```typescript
export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.outline },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />
      {/* ... other tabs ... */}
    </Tabs>
  );
}
```

### 1. Dashboard Screen

**File:** `src/app/(tabs)/dashboard.tsx`

Displays overview of monitored apps, policies, permission statistics, and recent activity.

**Components:**
- **Key Metrics Cards:**
  - Apps monitored (count)
  - Policies active (count)
  - Permission access attempts (last 24h count)
  - ML model status ("Not trained" / "Trained with 50 decisions")
  - Cards use Material Design 3 styling: rounded corners, elevation shadow, semantic colors.

- **Quick Actions:**
  - "Scan Apps" button (primary action, Material Design filled button)
  - "Review Pending" link
  - "View Activity" link

- **Permission Distribution Chart:**
  - Pie or bar chart showing dangerous permissions requested across all apps.
  - Use a charting library (e.g., `react-native-svg` + custom or `victory-native`).
  - Top 5 permissions listed below.

- **Recent Activity Feed:**
  - Last 10 permission access events.
  - Each entry: app icon + name, permission, action (allow/deny), timestamp.
  - Swipe-to-dismiss or archive capability.

- **Empty State:**
  - If no apps scanned: "No apps monitored yet. Tap Scan to get started."
  - Onboarding prompt.

**Data Flow:**
```
Dashboard → Zustand (appStore, policyStore) → SQLite queries
                                             ↓
Dashboard re-renders with data
```

**Performance:**
- Load cached data first (from Zustand).
- Fetch fresh data in background via `useFocusEffect()`.
- Use virtual scrolling for long lists (> 50 items).

### 2. App Scanner Screen

**File:** `src/app/(tabs)/scanner.tsx`

Real-time app scanning with progress, app list, and filtering.

**Sections:**
- **Scan Button & Progress:**
  - Large Material Design filled button: "Scan Installed Apps"
  - During scan: Show circular progress indicator with percentage (0–100).
  - Display status text: "Scanning installed apps...", "Analyzing permissions...", etc.
  - Disable interactions during scan.

- **App List (after scan):**
  - Lazy-load app list (fetch and render in batches).
  - Each app as a Material Design card:
    - App icon (left), app name (title), package ID (subtitle).
    - Dangerous permissions count (red pill badge on right).
    - Total permissions count.
    - Tap to open app detail screen (modal).
  - Sort/filter toolbar above list:
    - Sort: Name, Permissions Count, Last Scanned.
    - Filter: Show All, Dangerous Permissions Only, Unmonitored Only.
    - Search bar: Filter by app name or package ID.

- **Empty State:** "No apps found. Tap Scan to find installed apps."

**Child Modal: App Detail Screen**

**File:** `src/app/app-detail.tsx`

Displays detailed information about a selected app.

**Sections:**
- **App Header:**
  - Large app icon, app name, package ID, version, installer source.
  - Share button, uninstall shortcut (optional).

- **Tabs:**
  1. **Permissions Tab:**
     - List all permissions (dangerous first).
     - Each permission: name, category badge, grant status (granted/denied/not requested).
     - Color-coded: dangerous permissions in red/orange.
     - Search/filter by permission name.

  2. **Policies Tab:**
     - Existing policies for this app.
     - Each policy: permission, action badge (ALLOW/DENY/ASK), ML confidence (if available).
     - Tap to edit, long-press to delete.
     - "Create New Policy" button.

  3. **Activity Tab:**
     - Recent permission access attempts by this app.
     - Sorted by timestamp (newest first).
     - Pull-to-refresh, pagination.

- **Action Button:**
  - "Create Policy" button at bottom; navigates to policy builder.

### 3. Policy Builder Screen

**File:** `src/app/policy-builder.tsx`

Multi-step interactive flow to create or edit policies.

**Steps (Material Design 3 Stepper):**

1. **Select App:**
   - Searchable list of scanned apps.
   - Show recently used apps first.
   - Material Design list items with ripple feedback.

2. **Select Permission:**
   - List dangerous permissions for selected app.
   - Grouped by category (location, camera, contacts, etc.).
   - Search by permission name.
   - Show permission description on tap.

3. **Set Action:**
   - Radio buttons: ALLOW, DENY, ASK, ASK_ONCE.
   - Material Design radio button styling.
   - Description for each action.

4. **Optional Conditions:**
   - Toggles for:
     - Time-based: Enable/disable, set start/end hours (time picker).
     - Wi-Fi only: Enable/disable.
     - Screen on only: Enable/disable.
     - Quota: Enable/disable, set max accesses per hour (number input with stepper).
   - Each option has a Material Design toggle switch.

5. **Review & Save:**
   - Summary of policy (app, permission, action, conditions).
   - If ML model is trained:
     - Show "Model suggests: [action] (confidence: X%)"
     - User can accept or override.
   - Save button: Creates policy in SQLite, updates Zustand, triggers ML training.
   - Cancel button: Discards and closes.

**Error Handling:**
- Validation errors: Display inline, highlight invalid fields.
- Database errors: Show snackbar with error message and retry option.

### 4. Activity Monitor Screen

**File:** `src/app/(tabs)/activity.tsx`

Real-time and historical permission access logs with filtering and search.

**Sections:**

- **Filters & Search Toolbar:**
  - Search box: Full-text search across app names, permission types.
  - Filter chips (Material Design):
    - By app (multi-select dropdown).
    - By permission type (multi-select dropdown).
    - By action (GRANTED/DENIED/PROMPTED).
    - By time range (Last Hour, Last 24h, Last Week, Custom).
  - Clear all filters button.

- **Activity Feed:**
  - Lazy-load entries (virtual scrolling for 1,000+ entries).
  - Each entry:
    - App icon + name (left), permission, action badge, timestamp (right).
    - Material Design list item with divider.
    - Tap to open detail view (see below).
    - Swipe-to-delete (optional).
  - Pull-to-refresh at top.
  - Loading skeleton while fetching.

- **Empty State:** "No activity logs found. Adjust filters or scan apps."

**Child Modal: Log Detail View**

**File:** `src/app/log-detail.tsx`

Displays detailed information about a single permission access event.

**Sections:**
- Event metadata:
  - App name, icon, package ID.
  - Permission name and category.
  - Action taken (GRANTED/DENIED/PROMPTED).
  - Timestamp (human-readable + UTC).
  - Duration (if applicable).

- Context metadata (Material Design cards):
  - Is screen on (boolean).
  - Is on Wi-Fi (boolean).
  - Signal strength (dBm).
  - Battery percentage.
  - Time of day.

- Associated policy (if exists):
  - Policy details (action, conditions).
  - Option to view/edit policy.

- Action button:
  - "Create/Update Policy" button: Navigates to policy builder with app + permission pre-filled.

**Data Export:**

Modal with export options:
- Format: CSV, JSON, PDF.
- Scope: All logs, filtered logs.
- Save button: Writes file to Documents folder, shows success message with file path.

### 5. Settings Screen

**File:** `src/app/(tabs)/settings.tsx`

App configuration, ML model status, data management, appearance.

**Sections:**

- **ML Model:**
  - Training status (Not Trained / Trained with N decisions / Training... [progress]).
  - Last trained timestamp.
  - Confidence threshold slider (0.5–1.0, default 0.8).
  - "Retrain Now" button (async, non-blocking, shows toast on completion).
  - "View Accuracy" link: Shows validation metrics (accuracy %, precision, recall if available).
  - "Delete Training Data" button with confirmation dialog.

- **App Permissions (System):**
  - List system permissions required by PrivacyOS:
    - Camera (for QR code, if applicable).
    - Storage (for export, if applicable).
    - Notifications (for permission prompts).
    - Microphone (for voice input, if applicable).
  - Each with status (granted/not granted) and button to open Settings.

- **Data & Privacy:**
  - "Export All Data" button: Opens sheet with format options (JSON).
  - "Clear All Data" button with confirmation:
    - Checkbox: "I understand this will delete all policies, activity logs, and training data."
    - Confirm button: Clears SQLite, resets Zustand, restarts app.
  - Backup status (if cloud sync enabled in future): "Last backup: [timestamp]", "Sync Now" button.

- **Appearance:**
  - Theme selector: Light, Dark, System Default (radio buttons or Material Design buttons).
  - Font size selector: Small, Normal, Large (radio buttons or slider).
  - Apply immediately (no restart needed).

- **About:**
  - App version (read from `app.json`).
  - Build number.
  - License and open-source attributions (link to separate screen).
  - "Send Feedback" button: Opens email client or in-app feedback form.

**Material Design 3 Styling:**
- Settings items as Material Design list items (ListItem or Card).
- Sections separated by Material Design section headers.
- Toggles for boolean settings.
- Radio buttons for exclusive choices.
- Number inputs with steppers.
- Sliders for ranges.
- Dialogs with Material Design confirmation layouts.

---

## Integration Points & Data Flow

### 1. App Scan Flow

```
User taps "Scan" button (scanner.tsx)
        ↓
AppStore.startScan() [Zustand]
        ↓
appScanningService.scanWithProgress()
        ↓
scanWithProgress emits progress → AppStore updates scanProgress → UI re-renders
        ↓
For each app:
  - Insert/update in apps table [SQLite]
  - Query system permissions
  - Insert/update in app_permissions table [SQLite]
  - Extract icon (async)
        ↓
AppStore.setApps([...]) [Zustand]
        ↓
UI shows app list with fresh data
```

### 2. Policy Creation Flow

```
User creates policy via Policy Builder
        ↓
Validate inputs (Zod schema)
        ↓
Create policy object
        ↓
PolicyStore.addPolicy() [Zustand]
        ↓
policyService.createPolicy() [SQLite]
        ↓
Add to ml_training_data table [SQLite] (with features)
        ↓
In background: mlModelService.retrainInBackground()
        ↓
If 5+ new training examples: Trigger retraining
  - Fetch training data from ml_training_data table
  - Train TensorFlow.js model
  - Save model to model_versions table
  - Update PolicyStore with model status
        ↓
UI shows updated ML status and next recommendations use the new model
```

### 3. Permission Request Flow

```
Permission access attempt detected (by monitoring service)
        ↓
permissionMonitoringService.handlePermissionRequest(event)
        ↓
policyEnforcementService.evaluatePolicy(appId, permissionId)
        ↓
Query policies table [SQLite]
        ↓
If policy found:
  - Evaluate conditions
  - Determine action (ALLOW/DENY/ASK/ASK_ONCE)
Else:
  - mlModelService.predict(features) → get recommendation
        ↓
If action is ASK:
  - Show prompt to user (Material Design dialog)
  - User responds (Allow/Deny/Ask Next Time)
        ↓
Enforce action (grant/deny permission)
        ↓
Log to activity_logs table [SQLite]
        ↓
Add to ml_training_data table [SQLite] (if user action)
        ↓
Activity Monitor updates with new log entry
```

### 4. Dashboard Real-Time Update

```
Dashboard mounts
        ↓
useFocusEffect hook triggers
        ↓
Fetch data from SQLite:
  - Count from apps table
  - Count from policies table
  - Sum from activity_logs (last 24h)
  - ML model status from model_versions table
        ↓
Update Zustand dashboard state
        ↓
UI re-renders with fresh data
        ↓
If app is backgrounded and returns:
  - useFocusEffect triggers again
  - Re-fetch and update
```

---

## Error Handling & Validation

### Input Validation (Zod Schemas)

**Files:** `src/types/` and `src/schemas/`

```typescript
// App input
export const InstalledAppSchema = z.object({
  packageId: z.string().min(1, "Package ID required"),
  name: z.string().min(1, "App name required"),
  version: z.string().optional(),
  installerSource: z.enum(['play_store', 'app_store', 'sideloaded']),
  category: z.string(),
});

// Policy input
export const PolicySchema = z.object({
  appId: z.string().min(1),
  permissionId: z.string().min(1),
  action: z.enum(['ALLOW', 'DENY', 'ASK', 'ASK_ONCE']),
  conditions: z.object({
    time_window: z.object({ start_hour: z.number(), end_hour: z.number() }).optional(),
    wifi_only: z.boolean().optional(),
    screen_on_only: z.boolean().optional(),
    quota: z.object({ max_accesses_per_hour: z.number() }).optional(),
  }).optional(),
});
```

**Validation Points:**
- Form submissions (policy builder): Validate before sending to service.
- Database operations: Validate before insert/update.
- API responses (future): Validate before storing.

**Error Messages:**
- User-friendly: "App name is required" (not "app.name is required").
- Actionable: Suggest solutions (e.g., "Try a different app").
- Contextual: Reference the field in question.

### Database Errors

**Handling:**
- **Locked Database (concurrent writes):** Retry up to 3 times with exponential backoff (100ms, 300ms, 1s). After 3 failures, show error to user.
- **Out of Storage:** Query free space; if < 10MB, show alert "Storage running low. Clear activity logs?" → User confirms → Delete logs older than 7 days.
- **Corruption:** Auto-backup before operations. If error on read, attempt recovery from backup. If backup fails, reset database (data loss, but app recovers).
- **Foreign Key Violations:** Should not occur if schema design is correct. If it does, log error and investigate.

**Error Logging:**
- Create `src/services/errorLogger/` service.
- Log all errors to in-app error log (table or file).
- Keep errors for 7 days.
- Provide "Export Error Logs" in Settings for debugging.

```typescript
export interface AppError {
  id: string;
  message: string;
  stack?: string;
  context?: Record<string, any>; // route, action, user data
  severity: 'info' | 'warning' | 'error' | 'critical';
  timestamp: number;
}

export async function logError(error: Error, context?: any): Promise<void> {
  // Log to file/database
  // If critical, also show toast/alert to user
}
```

### Permission-Related Errors

**Handling:**
- **Permission denied by OS:** Gracefully skip that permission in scan; log event "Permission CAMERA denied"; prompt user: "PrivacyOS needs access to Camera. Enable it in Settings?" → User taps → Open Settings app to permission settings.
- **Timeout on permission access attempt:** Log event, default to ASK action, retry on next access.
- **App uninstalled during scan:** Remove from apps table (cascade delete via FK).

---

## Testing Strategy

### Unit Tests

**Coverage:**
- Zod schemas: Validate inputs (valid/invalid).
- Service functions: Mock SQLite, test business logic (e.g., policy evaluation, ML feature extraction).
- Zustand store: Test state mutations, selectors.

**Example:**
```typescript
describe('policyEnforcementService', () => {
  it('should evaluate ALLOW policy correctly', async () => {
    const mockDB = { query: jest.fn() };
    const service = new PolicyEnforcementService(mockDB);
    
    mockDB.query.mockResolvedValue({
      action: 'ALLOW',
      conditions: null,
    });
    
    const result = await service.evaluatePolicy('app1', 'permission1');
    expect(result).toBe('ALLOW');
  });
});
```

### Integration Tests

**Coverage:**
- App scanning: Mock native module, verify SQLite persistence.
- Policy creation: Create policy, verify in SQLite and Zustand.
- ML training: Create training data, train model, verify accuracy.
- Permission monitoring: Simulate permission request, verify enforcement.

**Example:**
```typescript
describe('Policy creation flow', () => {
  it('should create policy and update stores', async () => {
    const app = { id: 'app1', packageId: 'com.example' };
    const permission = { id: 'perm1', name: 'LOCATION' };
    
    await policyStore.addPolicy({
      appId: app.id,
      permissionId: permission.id,
      action: 'DENY',
    });
    
    const dbPolicy = await db.getPolicyById('policy1');
    expect(dbPolicy.action).toBe('DENY');
    expect(policyStore.policies).toContain(expect.objectContaining({ action: 'DENY' }));
  });
});
```

### UI Tests (Snapshot + Interaction)

**Tools:** React Native Testing Library

**Coverage:**
- Screens render without crashing.
- Buttons trigger correct actions.
- Lists display data correctly.
- Modals open/close.

**Example:**
```typescript
describe('Dashboard Screen', () => {
  it('should render metrics cards', () => {
    const { getByText } = render(<Dashboard />);
    expect(getByText(/Apps monitored/i)).toBeTruthy();
  });
  
  it('should navigate to scanner on button press', () => {
    const { getByTestId } = render(<Dashboard />);
    fireEvent.press(getByTestId('scan-button'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('scanner');
  });
});
```

### E2E Tests (Critical Paths)

**Tools:** Detox (Expo-compatible E2E framework)

**Scenarios:**
1. Scan apps → Create policy → Verify policy in list.
2. Simulate permission request → Verify prompt shown → User denies → Verify logged in activity.
3. Train ML model → Verify recommendations shown in policy builder.

---

## Deployment & Configuration

### Build Configuration (app.json & EAS)

**Plugins for Native Modules:**

```json
{
  "expo": {
    "plugins": [
      ["expo-router", { "root": "./src/app" }],
      ["expo-splash-screen", { ... }],
      ["expo-file-system", { ... }],
      ["expo-notifications", { ... }],
      ["@react-native-async-storage/async-storage", { ... }],
      ["@react-native-camera/camera", { ... }] // for future QR scanning
    ]
  }
}
```

### Android-Specific Configuration

**AndroidManifest.xml (via app.json permissions):**

```json
{
  "android": {
    "permissions": [
      "android.permission.QUERY_ALL_PACKAGES",
      "android.permission.READ_LOGS",
      "android.permission.CAMERA",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE"
    ],
    "package": "com.anonymous.PrivacyOS"
  }
}
```

### iOS-Specific Configuration

**Info.plist:**

```json
{
  "ios": {
    "infoPlist": {
      "NSCameraUsageDescription": "PrivacyOS needs camera access for app scanning",
      "NSPhotoLibraryUsageDescription": "PrivacyOS needs access to export activity logs",
      "NSLocalNetworkUsageDescription": "PrivacyOS monitors network activity for privacy insights"
    }
  }
}
```

### EAS Build Configuration (eas.json)

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk",
        "distribution": "internal"
      },
      "ios": {
        "buildType": "simulator"
      }
    },
    "production": {
      "android": {
        "buildType": "apk",
        "distribution": "store"
      },
      "ios": {
        "buildType": "archive"
      }
    }
  }
}
```

---

## Files to Create/Modify

### New Files to Create

**Data Layer:**
- `src/services/database/` (already exists, extend):
  - `src/services/database/appDao.ts` (new)
  - `src/services/database/permissionDao.ts` (new)
  - `src/services/database/activityLogDao.ts` (new)
  - `src/services/database/mlTrainingDataDao.ts` (new)
  - Extend `schema.ts` with new tables.

**Services Layer:**
- `src/services/appScanning/` (new):
  - `index.ts`, `androidScanner.ts`, `iosScanner.ts`, `appCategorizer.ts`
- `src/services/permissionMonitoring/` (new):
  - `index.ts`, `androidMonitor.ts`, `permissionEventHandler.ts`
- `src/services/mlModel/` (new):
  - `index.ts`, `featureExtractor.ts`, `modelStorage.ts`, `tensorflowSetup.ts`
- `src/services/policyEnforcement/` (new):
  - `index.ts`, `policyEvaluator.ts`, `promptManager.ts`
- `src/services/errorLogger/` (new):
  - `index.ts`

**State Management:**
- `src/store/appStore.ts` (new)
- Enhance `src/store/policyStore.ts`

**UI Layer:**
- `src/app/(tabs)/` (modify/create):
  - `_layout.tsx` (create root navigation)
  - `dashboard.tsx` (new)
  - `scanner.tsx` (new)
  - `policies.tsx` (new)
  - `activity.tsx` (new)
  - `settings.tsx` (new)
- `src/app/` (create modals):
  - `app-detail.tsx` (new)
  - `policy-builder.tsx` (new)
  - `log-detail.tsx` (new)
- `src/components/` (new):
  - `AppCard.tsx`, `PolicyCard.tsx`, `ActivityLogEntry.tsx`
  - `PromptDialog.tsx`, `PermissionSteps.tsx`
  - Reusable Material Design 3 components

**Types & Schemas:**
- Extend `src/types/` with:
  - `index.ts` (export all types)
  - `app.ts` (InstalledApp, AppCategory)
  - `permission.ts` (Permission types)
  - Extend `policy.ts` with new schemas
- Create `src/schemas/` directory for Zod validators

**Utils:**
- `src/utils/database.ts` (initialize and manage SQLite)
- `src/utils/permissions.ts` (permission helpers)
- `src/utils/ml.ts` (ML utilities)
- `src/utils/formatter.ts` (format dates, permission names, etc.)

**Tests:**
- `src/services/__tests__/`
- `src/store/__tests__/`
- `src/components/__tests__/`

### Files to Modify

- `src/app/_layout.tsx`: Create root navigation layout (currently may not exist).
- `src/store/policyStore.ts`: Remove sample data, add SQLite persistence.
- `src/types/policy.ts`: Extend with new policy structures (conditions, ML confidence).
- `src/types/index.ts`: Re-export all types.
- `package.json`: Add dependencies (TensorFlow.js, charting library, etc.).
- `app.json`: Add native module plugins.
- `tsconfig.json`: (Already configured for strict mode.)
- `.env` or config file: (Optional, for feature flags, API endpoints.)

### Dependencies to Add

**ML:**
- `@tensorflow/tfjs@^4.0.0`
- `@tensorflow/tfjs-react-native@^0.8.0`

**Charting (optional):**
- `react-native-svg@^13.0.0`
- `victory-native@^36.0.0` (or `react-native-chart-kit`)

**Background Tasks (Android):**
- `expo-task-manager@~58.0.0` (for background tasks; may already be in Expo)

**Notifications:**
- `expo-notifications@~58.0.0` (may already be installed)

**File System:**
- `expo-file-system@~58.0.0` (for export; may already be installed)

---

## Edge Cases & Special Considerations

### 1. App Installed/Uninstalled During Scan
- **Handling:** Continue scan with other apps. At end, re-scan if list changed. Log events for context.

### 2. Permission Request Timeout
- **Handling:** Default to previous decision or ASK again. Log timeout event. Notify user if critical permission.

### 3. High-Frequency Permission Requests (Burst)
- **Handling:** Suppress prompts if same (app, permission) requested 5+ times in < 1 minute. Log suppression event. Use previous decision.

### 4. ML Model Insufficient Training Data
- **Handling:** Disable recommendations until 20+ training examples. Show message in UI: "Need more data for recommendations."

### 5. Database Corruption
- **Handling:** Auto-backup before major operations. If corruption detected, restore from backup. If backup fails, reset database (inform user of data loss).

### 6. Low Storage
- **Handling:** Monitor free space. If < 10MB, prompt user to clear activity logs. Auto-delete logs older than 30 days daily.

### 7. Concurrent Permission Requests
- **Handling:** Queue requests if same app making multiple requests simultaneously. Process sequentially to avoid race conditions in logging.

### 8. App in Foreground but Screen Off
- **Handling:** Some permissions (location) may still be requested. Use device state (screen on) as a context feature but do not block requests.

### 9. Cross-Platform Permission Mapping
- **Handling:** Dangerous permissions differ between Android and iOS. Maintain a mapping table (e.g., `android.permission.ACCESS_FINE_LOCATION` ↔ `NSLocationWhenInUseUsageDescription`). Ensure UI shows platform-appropriate permissions.

### 10. App Reinstallation
- **Handling:** Treat as new app (different package ID or fresh install date). Merge old policies if same package ID detected (e.g., reinstall after uninstall).

---

## Performance Optimizations

### 1. App Scanning
- **Batch Icon Extraction:** Fetch icons asynchronously in batches of 5; don't block UI.
- **Permission Caching:** Cache permission metadata on first load; invalidate on OS updates.
- **Virtual Scrolling:** Use `FlatList` with `maxToRenderPerBatch=10` for long app lists.

### 2. Database Queries
- **Indexing:** Index `app_id`, `permission_id`, `created_at` for fast lookups.
- **Pagination:** Load activity logs in pages (50 entries per page).
- **Connection Pooling:** Keep single SQLite connection (handle concurrency via queue).

### 3. ML Model
- **Model Caching:** Keep trained model in memory (lazy-load on first inference).
- **Feature Normalization:** Pre-compute min/max values for features; reuse in inference.
- **Async Training:** Train in background via WorkManager; do not block UI.

### 4. UI Rendering
- **Lazy Loading:** Load screens only when first visited (Expo Router lazy evaluation).
- **Memoization:** Use `React.memo()` for expensive list items.
- **Virtualization:** Use `FlatList` or `react-native-super-grid` for large datasets.

### 5. Memory Management
- **Zustand Selectors:** Use granular selectors to avoid unnecessary re-renders.
- **SVG vs Raster:** Use SVG icons where possible (smaller bundle).
- **Image Compression:** Compress app icons to WebP if necessary.

---

## Security Considerations

### 1. Data at Rest
- **SQLite Encryption:** Use platform-provided encryption (Android: SQLCipher via native module, iOS: FileProtection APIs).
- **Sensitive Data:** Avoid storing raw file paths or PII in activity logs; mask or hash instead.

### 2. Data in Transit
- **Cloud Sync (Future):** Use TLS 1.3 for all network communication. Implement end-to-end encryption (client encrypts before sending).
- **API Authentication:** Use OAuth 2.0 or similar for multi-device sync.

### 3. App Security
- **Input Validation:** All user inputs validated with Zod before processing.
- **SQL Injection:** Prepared statements for all SQLite queries (enforced via DatabaseService).
- **Code Obfuscation:** Consider obfuscation for sensitive logic (future, if needed).

### 4. ML Model Security
- **Model Transparency:** Users can view model accuracy and feature importance (future enhancement).
- **Model Poisoning:** Implement anomaly detection for training data (flag outliers).

### 5. Permissions Handling
- **Least Privilege:** PrivacyOS requests only necessary permissions (camera if QR scanning; storage if export; notifications for prompts).
- **User Transparency:** Settings screen clearly lists all system permissions PrivacyOS uses.

---

## Deployment Strategy

### Phase 1: MVP (This Design)
1. Implement data layer (SQLite schema + DAOs).
2. Implement app scanning service (Android primary, iOS basic).
3. Implement policy storage and state management.
4. Implement Material Design 3 UI (dashboard, scanner, policies, activity, settings).
5. Basic real-time monitoring (foreground only on iOS, background on Android).
6. ML model training and inference (TensorFlow.js).

### Phase 2: Post-MVP (Future)
1. iOS background monitoring (app extensions).
2. Cloud sync (Firebase/Supabase).
3. Advanced analytics (permission usage trends, app behavior analysis).
4. Voice/natural language policy input.
5. Community policy sharing (crowd-sourced policies).

### Testing & QA
- Unit tests: 60+ test cases covering services and stores.
- Integration tests: 20+ test cases for critical flows.
- UI tests: Snapshot tests for all screens.
- E2E tests: 5+ critical user journeys (Detox).
- Manual testing: Device testing on Android 10+ and iOS 14+.

---

## Review Notes

No prior design review exists for this run. This document serves as the complete technical design ready for implementation.

---

## Appendix: Technology Rationale

### Why SQLite over AsyncStorage?
- **Complexity:** AsyncStorage fits simple key-value stores; SQLite handles relational data (apps, permissions, policies, logs).
- **Query Capability:** AsyncStorage requires fetching entire collections; SQLite enables filtered queries (e.g., "get all activity logs for app X in last 24h").
- **Scalability:** Activity logs may exceed 50,000 entries; AsyncStorage serializes/deserializes entire dataset, causing slowdown.
- **Transactions:** SQLite ensures atomicity (scan + policy creation happens together or not at all).

### Why TensorFlow.js?
- **On-Device:** Runs entirely on device; no cloud dependency or network latency.
- **Incremental Training:** Supports retraining on new data without full dataset reload.
- **JavaScript Native:** Works seamlessly in React Native; no additional native modules needed beyond TensorFlow.js React Native binding.
- **Model Serialization:** Easy to save/load models from local storage.

### Why Expo Router over React Navigation?
- **File-Based Routing:** Cleaner mental model; file structure mirrors app structure.
- **Lazy Loading:** Automatic code splitting, reduces initial bundle size.
- **Deep Linking:** Built-in deep link support with type safety.
- **Recommended by Expo:** Best practices aligned with Expo ecosystem.

### Why NativeWind + @expo/ui?
- **Tailwind for React Native:** NativeWind brings familiar Tailwind CSS utility classes to React Native.
- **Material Design 3 Tokens:** @expo/ui provides Material Design 3 components and color tokens.
- **Consistency:** Both tools work together seamlessly; no conflicting styling systems.
- **Customization:** Easy to override token colors for theming.

---

**End of Design Document**
