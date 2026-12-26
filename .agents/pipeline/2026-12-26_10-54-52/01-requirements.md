# PrivacyOS: Production-Grade Privacy Management System
## Requirements Document

**Version:** 1.0  
**Date:** December 26, 2026  
**Status:** Ready for Design Review

---

## Summary

Transform PrivacyOS from a demo app with static sample data into a production-grade privacy management system for iOS and Android. The system will scan installed applications, extract detailed permission and behavior information, train an on-device ML model to learn user privacy preferences, and enforce those policies through real-time monitoring and interactive prompts. Users will have a professional Material Design 3 interface to manage apps, define policies, view activity logs, and control ML training data—all with encryption and on-device storage, with optional cloud sync for multi-device support.

**Scope complexity:** Large-scale feature with six major subsystems (app scanning, policy data model, ML training, monitoring service, Material Design 3 UI, and storage layer). This requires phased implementation across multiple design iterations and development sprints.

---

## Assumptions & Clarifications

The following assumptions were made based on the original user request and inferred from context:

1. **Platform Priority:** While both Android and iOS are targeted, Android is the primary focus given the availability of react-native-get-installed-apps; iOS implementation will use platform-native APIs and may have feature parity limitations (e.g., runtime permission interception).

2. **ML Model Scope:** The TensorFlow.js model predicts Allow/Deny/Ask recommendations based on historical user decisions. It does not perform deep learning on app behavior analysis; instead, it learns decision patterns from user choices.

3. **On-Device First:** All data (apps, policies, activity logs, training data) is stored locally on the device using SQLite (Expo SQLite). Cloud sync is optional and treated as a future enhancement.

4. **Existing Architecture Preservation:** The clean architecture pattern (data → domain → UI) and existing state management (Zustand) and validation (Zod) will be preserved and extended.

5. **Material Design 3 Libraries:** Styling uses NativeWind (Tailwind for React Native) and Expo's @expo/ui components; Material Design 3 is achieved through design tokens, component composition, and professional UX patterns, not a third-party Material Design library.

6. **Feature Parity Limitations:**
   - iOS: Permission interception requires app extensions (not in scope for this phase); activity monitoring will be limited to logged events within the app's control.
   - Android: Full runtime permission interception is feasible via WorkManager + content providers.

7. **Demo Data Removal:** All hardcoded sample data (SAMPLE_POLICIES in constants) will be removed; the app will launch with an empty state and populate data only via real app scans.

---

## Functional Requirements

### 1. Real App Scanning (Android & iOS)

#### 1.1 App Discovery & Extraction
- **Req 1.1.1:** System shall scan installed applications on the device using platform-specific APIs:
  - Android: Use `react-native-get-installed-apps` or native module via RNNativeModules to access PackageManager
  - iOS: Use native APIs to enumerate installed apps (subject to sandbox restrictions)
- **Req 1.1.2:** For each installed app, extract and store:
  - App name (display name)
  - Package ID / Bundle ID (unique identifier)
  - App icon (bitmap or vector)
  - Version code/build number
  - Installer source (Play Store, side-loaded, etc.)
  - Installation timestamp
- **Req 1.1.3:** System shall categorize apps by type (social, productivity, games, system, utilities, etc.) using predefined categories or heuristics.
- **Req 1.1.4:** Scan performance: Complete scan of 20+ installed apps in under 5 seconds (measured on mid-range device).

#### 1.2 Permission Extraction
- **Req 1.2.1:** System shall extract both declared and dangerous permissions for each app:
  - Dangerous permissions (location, camera, microphone, contacts, storage, etc.)
  - Normal permissions (internet, vibration, etc.)
  - Custom permissions if declared by the app
- **Req 1.2.2:** Each permission shall be mapped to standardized permission names and grouped by capability (location, camera, contacts, etc.).
- **Req 1.2.3:** System shall store permission grant status (granted, denied, not requested) based on actual device permission settings.

#### 1.3 App Behavior Tracking (Runtime)
- **Req 1.3.1:** System shall monitor and log permission access attempts at runtime:
  - Permission type requested
  - Timestamp of access
  - Whether request was granted or denied
  - App that made the request
- **Req 1.3.2:** System shall track file system access:
  - Files accessed by each app (from logs, with privacy filtering)
  - Directory paths (with PII masking)
  - Read vs. write operations
- **Req 1.3.3:** System shall track network activity:
  - Domains contacted by each app
  - Number of requests
  - Data transferred (if available)
- **Req 1.3.4:** System shall track sensor usage:
  - Sensors accessed (GPS, accelerometer, etc.)
  - Duration of access
  - Frequency of access

### 2. Policy Data Model & Storage

#### 2.1 Data Schema (SQLite)
- **Req 2.1.1:** System shall maintain the following database tables:
  - `apps`: app_id (PK), package_id, app_name, icon, version, installer_source, category, scanned_at, first_seen, last_seen
  - `permissions`: permission_id (PK), permission_name, permission_category, is_dangerous, description
  - `app_permissions`: app_permission_id (PK), app_id (FK), permission_id (FK), is_granted, requested_at
  - `policies`: policy_id (PK), app_id (FK), permission_id (FK), action (ALLOW/DENY/ASK), conditions (JSON), ml_confidence, created_at, updated_at
  - `activity_logs`: log_id (PK), app_id (FK), permission_id (FK), action_taken (GRANTED/DENIED), timestamp, context (JSON)
  - `ml_training_data`: training_id (PK), app_id (FK), permission_id (FK), user_decision (ALLOW/DENY/ASK), features (JSON), created_at
  - `app_scan_history`: scan_id (PK), app_id (FK), scan_timestamp, permissions_count, behavior_summary
- **Req 2.1.2:** Schema shall support version migrations and schema evolution without data loss.

#### 2.2 Policy Representation
- **Req 2.2.1:** Each policy shall be associated with one app and one or more permissions.
- **Req 2.2.2:** Each policy shall have an action: ALLOW, DENY, ASK (prompt user), or ASK_ONCE (prompt once then remember).
- **Req 2.2.3:** Each policy may have optional conditions:
  - Time-based conditions (allow only during specific hours)
  - Context-based conditions (allow only on Wi-Fi, allow only when screen is on, etc.)
  - Quota conditions (allow up to N accesses per hour/day)
- **Req 2.2.4:** Each policy shall store an ML confidence score (0.0–1.0) indicating confidence in the recommendation.
- **Req 2.2.5:** Each policy shall store creation and update timestamps for audit trails.

#### 2.3 Activity Logging
- **Req 2.3.1:** System shall log all permission access attempts with:
  - App identifier
  - Permission requested
  - Action taken (granted or denied)
  - Timestamp (sub-second precision)
  - Context metadata (e.g., is_screen_on, is_on_wifi, signal_strength)
- **Req 2.3.2:** Activity logs shall be retained for at least 30 days; older logs may be archived or deleted.
- **Req 2.3.3:** System shall provide log export functionality (CSV or JSON) for user privacy reviews.

#### 2.4 ML Training Data Storage
- **Req 2.4.1:** System shall store training examples (app, permission, user decision) for ML model retraining.
- **Req 2.4.2:** Training data shall be retained locally and not transmitted without explicit user consent.
- **Req 2.4.3:** System shall allow users to delete training data in bulk or selectively.

### 3. ML Model for Policy Learning

#### 3.1 Model Architecture
- **Req 3.1.1:** System shall use TensorFlow.js to train an on-device neural network model.
- **Req 3.1.2:** Model input features (from app scanning and policy history):
  - App category (categorical, one-hot encoded)
  - Permissions requested (multi-hot encoded)
  - App publisher / developer (categorical or hashed)
  - Number of previous user decisions for this app
  - User's historical allow/deny ratio for the permission type
  - Device state features (time of day, on Wi-Fi, etc.)
- **Req 3.1.3:** Model output: Confidence scores for three classes (ALLOW, DENY, ASK):
  - Scores sum to 1.0 (softmax)
  - Highest score is recommended action
  - Score ≥ 0.8 indicates high confidence; < 0.6 indicates ambiguity
- **Req 3.1.4:** Model architecture:
  - Input layer: 20–30 normalized features
  - Two hidden layers: 32 and 16 units (ReLU activation)
  - Output layer: 3 units (softmax)
  - Total parameters: < 2,000 for minimal inference latency

#### 3.2 Training & Retraining
- **Req 3.2.1:** System shall train the model incrementally as users make policy decisions (every 5–10 new decisions or on-demand).
- **Req 3.2.2:** Initial model training requires at least 20 user decisions to avoid overfitting; confidence scores are proportional to training data volume.
- **Req 3.2.3:** Model shall be retrained with 80% of historical decisions; 20% held as validation set to measure accuracy.
- **Req 3.2.4:** Retraining shall occur asynchronously (background task) and not block UI; estimated time: < 500ms on mid-range devices.
- **Req 3.2.5:** Model shall be serialized to local storage (JSON format via TensorFlow.js) after each training cycle.
- **Req 3.2.6:** System shall maintain version history of trained models (up to 10 versions) for rollback if accuracy degrades.

#### 3.3 Inference & Recommendations
- **Req 3.3.1:** When a permission access attempt is detected, system shall extract features from app metadata and invoke the trained model.
- **Req 3.3.2:** Model shall return a recommendation (ALLOW/DENY/ASK) with confidence score.
- **Req 3.3.3:** Recommendations with confidence < 0.6 shall default to ASK (prompt user) regardless of predicted class.
- **Req 3.3.4:** Inference latency: < 50ms per prediction on mid-range devices.
- **Req 3.3.5:** System shall allow users to override model recommendations; overrides are logged and fed back into training data.

#### 3.4 ML Model Controls & Transparency
- **Req 3.4.1:** Settings screen shall show:
  - Current model status (not trained, trained with N decisions, last trained at timestamp)
  - Confidence threshold (user-adjustable, default 0.8)
  - Training data size (number of training examples)
  - Option to view model accuracy on validation set
  - Option to delete all training data and reset model
- **Req 3.4.2:** When a recommendation is shown, users shall be able to view the confidence score and explanation of why the app was categorized a certain way.

### 4. Professional UI/UX (Material Design 3)

#### 4.1 Design System & Components
- **Req 4.1.1:** UI shall follow Material Design 3 principles:
  - Dynamic color system (Material You) with theme-based colors
  - Rounded corners (20dp default, 12dp for smaller elements)
  - Proper typography hierarchy (Display, Headline, Title, Body, Label styles)
  - Semantic color tokens (primary, secondary, tertiary, error, etc.)
  - Appropriate elevation and shadow treatment
- **Req 4.1.2:** Components shall use Expo @expo/ui and NativeWind (Tailwind CSS for React Native) for consistent styling.
- **Req 4.1.3:** UI shall support light and dark themes; theme selection from device settings or manual override.
- **Req 4.1.4:** All text shall be readable (WCAG AA compliant contrast ratios); minimum font size 12sp for body text.

#### 4.2 Navigation Structure
- **Req 4.2.1:** Bottom tab navigation with 5 primary screens:
  1. **Dashboard:** Overview and quick actions
  2. **App Scanner:** Scan apps and view app list
  3. **Policies:** Create, view, and manage policies
  4. **Activity Monitor:** Real-time and historical logs
  5. **Settings:** App configuration, ML model status, data export
- **Req 4.2.2:** Top navigation/header on each screen with appropriate branding and action buttons.
- **Req 4.2.3:** Use Expo Router for all navigation; lazy-load screens to reduce initial bundle size.

#### 4.3 Dashboard Screen
- **Req 4.3.1:** Top cards (key metrics):
  - Total apps monitored (count)
  - Policies active (count)
  - Permission access attempts (last 24h count)
  - ML model status (not trained / trained with N decisions)
- **Req 4.3.2:** Quick actions section:
  - "Scan Apps" button
  - "Review Pending Policies" link
  - "View Activity" link
- **Req 4.3.3:** Permission distribution chart:
  - Pie or bar chart showing distribution of dangerous permissions across apps
  - Top 5 most-requested permissions listed below chart
- **Req 4.3.4:** Recent activity feed:
  - Last 10 permission access attempts
  - Timestamp, app name, permission, action taken
  - Swipe-to-dismiss or archive capability
- **Req 4.3.5:** UI state handling:
  - Skeleton loaders while data is loading
  - Empty state with onboarding prompt if no apps have been scanned yet
  - Error state with retry option if something fails

#### 4.4 App Scanner Screen
- **Req 4.4.1:** "Scan Apps" button at top; scanning shall:
  - Show progress indicator (linear or circular) with percentage or count
  - Disable interactions during scan
  - Display real-time scanning status ("Scanning installed apps...", "Analyzing permissions...", etc.)
  - Complete in < 5 seconds
- **Req 4.4.2:** App list (after scan completes):
  - Each app as a card with:
    - App icon, name, package ID
    - Number of permissions requested
    - Dangerous permissions count (highlighted in red/warning color)
    - Tap to open app detail screen
  - Sort options: By name, by dangerous permissions count, by last scanned
  - Filter options: Show all, show only apps with dangerous permissions, show only unmonitored apps
- **Req 4.4.3:** App detail screen (child route):
  - App name, icon, publisher, version, installer source
  - Tabs:
    - **Permissions:** List of all permissions (dangerous first) with grant status
    - **Policies:** Existing policies for this app; "Create New Policy" button
    - **Activity:** Recent permission access attempts by this app
  - Action button: "Create Policy for This App"

#### 4.5 Policy Builder Screen
- **Req 4.5.1:** Policy list view:
  - Cards showing: App name, permission, action (ALLOW/DENY/ASK), ML confidence
  - Tap to edit, long-press to delete
  - Sort by: app name, permission, action, recency
  - Filter by: action type, app category
- **Req 4.5.2:** Create/Edit policy flow:
  - Step 1 – Select app: Search or scroll list of scanned apps
  - Step 2 – Select permission: List dangerous permissions for the app, search by name
  - Step 3 – Set action: Radio buttons for ALLOW, DENY, ASK, ASK_ONCE
  - Step 4 – Optional conditions: Toggle switches for time-based, context-based (Wi-Fi only, screen on), quota
  - Step 5 – Review & save: Show summary, ML recommendation (if model is trained), save button
- **Req 4.5.3:** ML recommendation display:
  - If model is trained: Show "Model suggests: [action] (confidence: X%)"
  - User can accept or override
  - Explanation text: "This suggestion is based on your decisions for similar permissions"
- **Req 4.5.4:** Bulk policy actions:
  - "Apply to all apps of this category" (e.g., block location for all games)
  - "Quick template" options (e.g., "Strict," "Moderate," "Permissive")

#### 4.6 Activity Monitor Screen
- **Req 4.6.1:** Real-time activity stream:
  - Log entries sorted by timestamp (newest first)
  - Each entry shows: App icon/name, permission, action (GRANT/DENY/PROMPT), timestamp, context tags
  - Pull-to-refresh to reload logs
  - Pagination or infinite scroll to load older logs
- **Req 4.6.2:** Filters:
  - By app (multi-select)
  - By permission type (multi-select)
  - By action (allow/deny/prompt)
  - By time range (last hour, last 24h, last week, custom)
- **Req 4.6.3:** Search: Full-text search across app names and permission types
- **Req 4.6.4:** Log detail view (tap entry):
  - Full context metadata (is_screen_on, is_on_wifi, etc.)
  - Associated policy (if any)
  - Option to create/update policy based on this access attempt
- **Req 4.6.5:** Data export:
  - "Export Logs" button opens sheet with format options (CSV, JSON, PDF)
  - Filtered based on current filters/search
  - File saved to Documents folder

#### 4.7 Settings Screen
- **Req 4.7.1:** Sections:
  - **App Permissions:** System permissions required by PrivacyOS (camera for QR code, storage for export, notifications)
  - **ML Model:**
    - Training status and size
    - Confidence threshold slider (0.5–1.0)
    - "Retrain Now" button
    - "Delete All Training Data" with confirmation
    - "View Model Accuracy" link (shows validation metrics)
  - **Data & Privacy:**
    - "Export All Data" (policies, apps, activity logs as JSON)
    - "Clear All Data" with confirmation
    - Backup status (if cloud sync enabled)
  - **Appearance:**
    - Theme selector (Light, Dark, System default)
    - Font size selector (Small, Normal, Large)
  - **About:**
    - App version, build number
    - License and open-source attributions
    - Feedback/bug report link

#### 4.8 Animations & Transitions
- **Req 4.8.1:** Transitions between screens: Slide (default for tab navigation), fade for modals/bottom sheets
- **Req 4.8.2:** List animations: Staggered entry of items (100ms delay per item) for visual delight
- **Req 4.8.3:** Loading states: Shimmer effect or pulse animation for skeleton loaders
- **Req 4.8.4:** Interaction feedback: Ripple effect on button press (iOS: highlight fade), haptic feedback on critical actions

### 5. Real-Time Permission Monitoring & Enforcement

#### 5.1 Monitoring Service Architecture
- **Req 5.1.1:** Android: Implement a background service using WorkManager or native BroadcastReceiver to listen for permission access events.
- **Req 5.1.2:** iOS: Limitations due to sandbox; implement via app extensions (NotificationServiceExtension, ContentFilter) in future phase. For MVP, monitor events within app foreground only.
- **Req 5.1.3:** Service shall be automatically started on app installation and device boot.
- **Req 5.1.4:** Service shall be configurable (disable/enable) from Settings screen.

#### 5.2 Permission Interception & Logging
- **Req 5.2.1:** System shall capture permission access attempts at the platform level (Android: via system hooks or permission monitoring APIs).
- **Req 5.2.2:** For each access attempt, system shall:
  - Identify the app making the request
  - Identify the permission being requested
  - Look up the matching policy
  - Execute the policy action
  - Log the event to activity log
- **Req 5.2.3:** Latency for policy lookup and enforcement: < 100ms (to avoid permission timeout)

#### 5.3 Policy Enforcement
- **Req 5.3.1:** ALLOW action: Grant the permission request immediately
- **Req 5.3.2:** DENY action: Deny the permission request immediately; app receives error
- **Req 5.3.3:** ASK action: Show a user prompt (notification or dialog) asking for confirmation; user has 10 seconds to respond
- **Req 5.3.4:** ASK_ONCE action: Prompt user once per session; remember decision for duration of session
- **Req 5.3.5:** Conditional actions: Enforce conditions (e.g., allow only if on Wi-Fi, allow only between 9 AM–5 PM)

#### 5.4 User Prompts & Notifications
- **Req 5.4.1:** Prompt design (Material Design 3):
  - Title: "Permission Request"
  - Body: "[App name] is requesting access to [permission type]"
  - Context: "This app requested location 3 times in the last 24 hours"
  - Buttons: "Allow", "Deny", "Ask Next Time"
  - Checkbox: "Remember this decision for this app" (optional)
- **Req 5.4.2:** Notification design (if prompt is missed):
  - Title: "[App name] was denied [permission]"
  - Body: "Tap to view policy or change decision"
  - Action: Tap opens Activity Monitor with pre-filtered logs
- **Req 5.4.3:** High-frequency access prevention:
  - If same app requests same permission 5+ times in < 1 minute, suppress prompts and default to previous decision
  - Log suppression event

#### 5.5 Service Reliability & Battery Optimization
- **Req 5.5.1:** Service shall use WorkManager on Android for reliable background execution with battery optimization.
- **Req 5.5.2:** Service shall not poll; instead, use event-driven architecture (BroadcastReceiver or intent listeners).
- **Req 5.5.3:** Battery impact: Monitoring service shall use < 2% battery per 24 hours under normal usage.
- **Req 5.5.4:** Service shall gracefully handle app uninstalls, permission revocations, and device restarts.

### 6. Backend & Database (On-Device + Optional Cloud Sync)

#### 6.1 Local SQLite Database
- **Req 6.1.1:** Use Expo SQLite (expo-sqlite) for all local storage; database file at app-managed location.
- **Req 6.1.2:** Database initialization: Auto-create schema on first app launch; validate schema integrity on each app start.
- **Req 6.1.3:** Encryption: SQLite database shall be encrypted at rest using platform-provided APIs (Android: SQLCipher via native module, iOS: FileProtection).
- **Req 6.1.4:** Database transactions: All multi-step operations (e.g., scan and policy creation) shall be atomic.
- **Req 6.1.5:** Query performance: All queries shall use indexed fields; full scans of > 1000 records shall not occur during UI interactions.

#### 6.2 Data Service Layer
- **Req 6.2.1:** Implement data access objects (DAOs) or query builders for each table:
  - AppDAO: CRUD operations on apps table
  - PolicyDAO: CRUD operations on policies table
  - ActivityLogDAO: Append-only log writes, range queries for filtering
  - MLTrainingDataDAO: Training data storage and retrieval
- **Req 6.2.2:** Each DAO shall provide high-level methods (e.g., `getPoliciesForApp(appId)`, `logPermissionAccess()`) hiding SQL details.
- **Req 6.2.3:** DAOs shall validate input data using Zod schemas before database operations.
- **Req 6.2.4:** DAOs shall handle database errors gracefully (locked database, out of storage) with retry logic and meaningful error messages.

#### 6.3 Cloud Sync (Optional, Future Phase)
- **Req 6.3.1:** Optional integration with Firebase Firestore or Supabase for cloud backup and multi-device sync.
- **Req 6.3.2:** Sync shall be:
  - User-initiated (not automatic) in MVP
  - One-way (upload policies and settings to cloud, download on new device)
  - Encrypted end-to-end (PrivacyOS has keys, cloud provider cannot read data)
  - Only with explicit user consent and authentication
- **Req 6.3.3:** Sync conflicts: Last-write-wins strategy for policy conflicts; user manually resolves if needed.

### 7. Data Validation & Error Handling

#### 7.1 Input Validation
- **Req 7.1.1:** All external inputs (user form submissions, API responses, database reads) shall be validated using Zod schemas.
- **Req 7.1.2:** Validation errors shall be user-friendly and actionable (e.g., "Permission name must not be empty" vs. "Validation failed").
- **Req 7.1.3:** File inputs (exports, backups) shall be scanned for malware (future: integrate with VirusTotal API if applicable).

#### 7.2 Error Handling
- **Req 7.2.1:** Database errors:
  - Locked database (another process writing): Retry up to 3 times with exponential backoff (100ms, 300ms, 1s)
  - Out of storage: Show user-friendly error with mitigation options (delete old logs, clear cache)
  - Corruption: Trigger auto-recovery (restore from backup if available, or reset database)
- **Req 7.2.2:** Permission-related errors:
  - Permission denied by OS: Gracefully skip that permission, log the event, prompt user to grant permission from Settings
  - Permission timeout: Default to ASK action, retry next access
- **Req 7.2.3:** App scanning errors:
  - App installed/uninstalled during scan: Continue with other apps, re-scan at end
  - Insufficient permissions to scan: Show prompt, provide link to Settings
- **Req 7.2.4:** ML model errors:
  - Insufficient training data: Disable recommendations, show message "Need more data for recommendations"
  - Model training crash: Revert to previous model version, log error for debugging
- **Req 7.2.5:** Error logging: All errors shall be logged to a local error log (kept for 7 days) for diagnostics.

---

## Non-Functional Requirements

### Performance
- **Perf 1:** App cold start time (first launch): < 2 seconds
- **Perf 2:** App hot start (from background): < 500ms
- **Perf 3:** Dashboard load time: < 1 second
- **Perf 4:** App scanning (20 apps): < 5 seconds
- **Perf 5:** Policy list rendering (100+ policies): < 500ms, with pagination or virtual scrolling
- **Perf 6:** ML model inference: < 50ms per prediction
- **Perf 7:** Activity log queries (filtering 10,000+ entries): < 2 seconds

### Scalability
- **Scale 1:** Support up to 500 installed apps without degradation
- **Scale 2:** Support up to 50,000 activity log entries without exceeding 50MB database size
- **Scale 3:** Support up to 1,000 policies without UI lag
- **Scale 4:** Zustand store with 1,000+ items shall not freeze UI during updates

### Battery & Resource Usage
- **Resource 1:** Monitoring service: < 2% battery per 24 hours
- **Resource 2:** App memory footprint: < 150MB on average
- **Resource 3:** Database file size: < 50MB for typical usage (1 year of logs)

### Security & Privacy
- **Security 1:** SQLite database shall be encrypted at rest
- **Security 2:** No app data shall be transmitted without explicit user consent
- **Security 3:** Activity logs shall not contain PII (paths, file names) unless explicitly requested for export
- **Security 4:** ML training data shall not be transmitted to cloud without encryption
- **Security 5:** Permission prompts shall not leak sensitive information (e.g., full file paths)

### Reliability
- **Reliability 1:** Monitoring service shall have 99% uptime (< 10 minutes downtime per week)
- **Reliability 2:** Database shall not corrupt under normal or abnormal shutdown (kill app, low storage)
- **Reliability 3:** Scheduled operations (cleanup of old logs) shall complete or gracefully defer if interrupted

### Compatibility
- **Compat 1:** Android 10+ (API level 29+)
- **Compat 2:** iOS 14+ (or latest 2 major versions)
- **Compat 3:** Devices with >= 2GB RAM
- **Compat 4:** React Native 0.88+, Expo 58+

### Accessibility
- **A11y 1:** All UI elements shall be screen-reader compatible (WCAG 2.1 Level AA)
- **A11y 2:** Minimum text contrast: 4.5:1 for normal text, 3:1 for large text
- **A11y 3:** Touch targets: Minimum 48dp x 48dp
- **A11y 4:** Font sizing: User-adjustable, minimum 12sp
- **A11y 5:** No color-only information: Status indicators use color + icon or text

### Maintainability
- **Maintain 1:** Code shall follow TypeScript strict mode; 100% type coverage
- **Maintain 2:** Functions shall be < 100 lines; complex logic shall be extracted to utilities
- **Maintain 3:** Database migrations shall be versioned and tested
- **Maintain 4:** Error handling shall be centralized (error boundary, error logger service)

---

## Acceptance Criteria

### App Scanning
1. User can tap "Scan Apps" button and see real-time progress (percentage or count incremented every 1-2 seconds)
2. Scan completes in < 5 seconds for a device with 20-50 installed apps
3. App list displays all scanned apps with correct names, icons, and package IDs
4. Dangerous permissions are correctly identified and highlighted
5. App details screen shows all permissions with grant status accurate to device settings
6. User can filter and sort the app list (by name, by permission count, by last scanned)

### Policies & ML Model
7. User can create a new policy by selecting app → permission → action
8. User can save policy successfully; policy appears in policy list immediately
9. After 20+ user decisions, ML model training completes in < 1 second (background)
10. Model training completes without freezing UI
11. When viewing a policy or permission access prompt, model recommendation is shown with confidence score
12. User can override model recommendation; override is logged and affects future training
13. User can reset model from Settings; training data is deleted and model is uninitialized
14. Model accuracy on validation set is ≥ 70% after 50 training examples

### Activity Monitoring
15. Permission access attempts are logged within 100ms of occurrence
16. Activity log displays entries with correct app name, permission, action (allow/deny), and timestamp
17. User can filter activity logs by app, permission type, and time range
18. User can export activity logs as CSV or JSON; file is created successfully in Documents folder
19. User receives a notification or in-app prompt when a permission access attempt matches a policy with ASK action
20. User can tap prompt to allow, deny, or ask next time; decision is enforced immediately and logged

### UI/UX & Material Design 3
21. App launches with professional Material Design 3 styling (rounded corners, proper typography, semantic colors)
22. Light and dark themes are available; switching themes updates all screens immediately
23. Navigation via bottom tab bar works smoothly; screen transitions are animated
24. Dashboard displays key metrics (apps monitored, policies, ML model status) with correct data
25. All screens are responsive and readable on both portrait and landscape orientations (if applicable)
26. All interactive elements (buttons, inputs, cards) have appropriate touch feedback (ripple, highlight)
27. No hardcoded demo data is visible; app starts with empty state if no apps have been scanned

### Data Persistence & Reliability
28. Policies, activity logs, and app data persist after app is closed and reopened
29. Data survives a device reboot or app crash (auto-recovery)
30. Database size remains < 50MB after 1 year of usage with daily activity
31. Database queries for large datasets (10,000+ entries) complete in < 2 seconds
32. User can clear all data from Settings; all data is deleted (except user preferences like theme)

### Cross-Platform
33. App builds and runs on Android without errors
34. App builds and runs on iOS without errors (or documents limitations)
35. App has the same feature set on both platforms (or documents intentional differences)

### Performance & Resource Usage
36. Cold start (first launch from installation) completes in < 2 seconds
37. Hot start (app from background, no data loss) completes in < 500ms
38. Monitoring service runs continuously without crashing or draining > 2% battery per 24 hours
39. App memory usage remains < 150MB during normal operation (measured after 10 minutes of use)

### Error Handling & User Feedback
40. If database becomes corrupted, app shows error message and offers to reset or recover
41. If app scan fails (insufficient permissions), user is prompted to grant permission from Settings
42. If ML model training fails, error is logged and UI shows "Model training failed" with retry button
43. Network errors (if cloud sync is enabled) are handled gracefully with retry logic

---

## Out of Scope

The following features and requirements are explicitly out of scope for this phase:

1. **Cloud Sync & Multi-Device:** Cloud backup and synchronization across devices (Firebase/Supabase integration) is deferred to a future phase.

2. **Advanced ML Features:**
   - Deep behavior analysis (analyzing app traffic, file access patterns in detail)
   - Anomaly detection (flagging unusual permission access)
   - Federated learning (training across multiple devices)
   - Custom model architectures (beyond the specified 3-layer network)

3. **iOS App Extensions:** Real-time permission interception on iOS via NotificationServiceExtension or ContentFilter is deferred; MVP will monitor events in-app only.

4. **Third-Party Library Integration:** Integration with security/antivirus providers (VirusTotal, Kaspersky) is out of scope; malware detection is not performed.

5. **Advanced Notifications:** Push notifications, local notification scheduling, and notification channels configuration are out of scope.

6. **Custom App Behavior Profiling:** Automated analysis of network traffic, encrypted file contents, or sensor data usage patterns is out of scope; only logged events are tracked.

7. **Policy Sharing & Community:** Sharing policies with other users, downloading community-created policies, or policy marketplaces are out of scope.

8. **Admin/Parental Controls:** Device administrator features or family policies are out of scope.

9. **Automated Threat Response:** Automatic blocking, app quarantine, or enforcement without user confirmation is out of scope.

10. **i18n & Localization:** Multi-language support is out of scope for MVP; app is English-only.

11. **Foldable Device Optimization:** Specialized UI for foldable devices is out of scope; app is designed for standard phones/tablets.

12. **Web Dashboard:** Companion web app or cloud dashboard is out of scope.

---

## Success Metrics

By the end of implementation, the following metrics should be achievable:

- **Functional Completeness:** All acceptance criteria (1-43) are met
- **Code Quality:** TypeScript strict mode, 100% type coverage, linting passes
- **Performance:** All performance targets (Perf 1-7) are met
- **User Satisfaction:** App should feel responsive and professional; no ANRs (Android Not Responding) or crashes during normal usage
- **ML Model Accuracy:** ≥ 70% accuracy on validation set after 50 training examples
- **Test Coverage:** Unit tests for data layer, ML inference, and policy logic; integration tests for end-to-end scanning and policy enforcement
- **Documentation:** TypeScript interfaces and key functions are documented with JSDoc comments

---

## Notes for Design Review

- **Phasing:** This is a large project; consider breaking into phases: (Phase 1) app scanning + policy storage + UI redesign, (Phase 2) ML model training, (Phase 3) real-time monitoring service, (Phase 4) cloud sync.
- **Native Module Strategy:** App scanning requires native code (Android: react-native-get-installed-apps or custom module; iOS: native Swift bridge). Determine whether to use existing libraries or implement custom modules.
- **ML Library Choice:** TensorFlow.js is chosen for portability and on-device inference; consider alternatives (Core ML for iOS, TensorFlow Lite for Android) if TensorFlow.js performance is insufficient.
- **Testing Strategy:** Mocking platform-specific APIs (PackageManager on Android, Info.plist on iOS) is critical for unit testing without a device.
- **Expo Limitations:** Expo Go may not support all native modules; a development build may be required. Coordinate with EAS Build for CI/CD.
