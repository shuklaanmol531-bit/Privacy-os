# Implementation Plan: PrivacyOS Production-Grade Privacy Management System

**Status:** Ready for Implementation  
**Estimated Effort:** High (14+ full coding tasks)  
**Dependencies:** Ordered by dependency; each item leaves the codebase buildable.

---

## Phase 1: Data Layer & Core Services (Foundations)

- [x] 1. Create SQLite database schema with all 7 tables (apps, permissions, app_permissions, policies, activity_logs, ml_training_data, model_versions) and implement core database initialization in `src/services/database/db.ts`. Add new DAO layer files: `appDao.ts`, `permissionDao.ts`, `activityLogDao.ts`, `mlTrainingDataDao.ts`. Extend `src/services/database/schema.ts` with all table definitions, indices, and migrations logic.
      Files: `src/services/database/db.ts` (modify), `src/services/database/schema.ts` (modify), `src/services/database/appDao.ts` (create), `src/services/database/permissionDao.ts` (create), `src/services/database/activityLogDao.ts` (create), `src/services/database/mlTrainingDataDao.ts` (create)
      Verify: Run `npx @expo/agent-cli lint` to confirm TypeScript compiles with no errors. Manually test that SQLite opens and schema tables are created by calling initialization code.

- [x] 2. Create all TypeScript type definitions and Zod validation schemas for the app. Define types in `src/types/app.ts`, `src/types/permission.ts` (extend), `src/types/policy.ts` (extend), `src/types/activity.ts` (new), `src/types/ml.ts` (new). Create `src/schemas/index.ts` with Zod validators for all major data structures (InstalledApp, Permission, Policy, ActivityLog, MLTrainingData). Ensure strict TypeScript mode.
      Files: `src/types/app.ts` (create), `src/types/permission.ts` (modify), `src/types/policy.ts` (modify), `src/types/activity.ts` (create), `src/types/ml.ts` (create), `src/types/index.ts` (modify to re-export), `src/schemas/index.ts` (create)
      Verify: Run `npx @expo/agent-cli typecheck` and confirm no TypeScript errors. Test one Zod schema (e.g., validate a valid app object and an invalid one) manually.

- [x] 3. Create error logging service in `src/services/errorLogger/index.ts` with methods to log errors to SQLite, fetch recent errors, and export error logs. Implement AppError type with id, message, stack, context, severity, timestamp. Create table in schema for error storage (retention: 7 days).
      Files: `src/services/errorLogger/index.ts` (create), `src/services/database/schema.ts` (extend with error_logs table)
      Verify: Create a test error, log it, query it back from database, confirm all fields are stored and retrieved correctly.

---

## Phase 2: App Scanning & Permission Services

- [x] 4. Implement app scanning service in `src/services/appScanning/index.ts` with platform-agnostic interface. Create `src/services/appScanning/androidScanner.ts` (primary) and `src/services/appScanning/iosScanner.ts` (basic), and `src/services/appScanning/appCategorizer.ts` (heuristic categorization). Implement `scanInstalledApps()`, `getAppPermissions()`, `categorizeApp()`, and `scanWithProgress()` methods. For Android, use `react-native-get-installed-apps` or native module. For iOS, use basic fallback. Handle permissions gracefully; extract icons asynchronously in batches.
      Files: `src/services/appScanning/index.ts` (create), `src/services/appScanning/androidScanner.ts` (create), `src/services/appScanning/iosScanner.ts` (create), `src/services/appScanning/appCategorizer.ts` (create), `package.json` (add react-native-get-installed-apps or equivalent)
      Verify: Run app on Android emulator/device or iOS simulator, manually trigger app scan via console, confirm apps are returned with correct metadata (name, package ID, permissions). Verify < 5 second scan for 50 apps.

- [x] 5. Implement permission monitoring service in `src/services/permissionMonitoring/index.ts`. Create `src/services/permissionMonitoring/androidMonitor.ts` (WorkManager integration) and `src/services/permissionMonitoring/permissionEventHandler.ts` (core logic). Implement `startMonitoring()`, `stopMonitoring()`, `handlePermissionRequest()`, `isMonitoring()`. For Android, integrate with WorkManager for background listening. For iOS, listen in foreground only. Implement queue-based sequential processing to avoid race conditions. Latency target: < 100ms.
      Files: `src/services/permissionMonitoring/index.ts` (create), `src/services/permissionMonitoring/androidMonitor.ts` (create), `src/services/permissionMonitoring/permissionEventHandler.ts` (create)
      Verify: Manually test on Android/iOS by triggering permission requests (e.g., request camera access), confirm service detects and handles requests within latency budget. Confirm no crashes on permission timeout.

- [x] 6. Create policy enforcement service in `src/services/policyEnforcement/index.ts`. Create `src/services/policyEnforcement/policyEvaluator.ts` (policy lookup and condition evaluation) and `src/services/policyEnforcement/promptManager.ts` (Material Design prompt UI). Implement `evaluatePolicy()`, `enforceAction()`, `showPrompt()`. Implement condition evaluation (time window, Wi-Fi only, quota). Implement high-frequency suppression (suppress prompts if same app+permission requested 5+ times in < 1 minute). Prompt UI shows app name, permission type, previous decision count, with timeout (10s auto-deny).
      Files: `src/services/policyEnforcement/index.ts` (create), `src/services/policyEnforcement/policyEvaluator.ts` (create), `src/services/policyEnforcement/promptManager.ts` (create)
      Verify: Test policy evaluation with different policy actions (ALLOW, DENY, ASK, ASK_ONCE) and conditions. Test prompt UI on-device with Material Design 3 styling and 10s timeout. Verify high-frequency suppression with mock repeated requests.

---

## Phase 3: ML Model & Activity Logging

- [x] 7. Implement ML model service in `src/services/mlModel/index.ts` with TensorFlow.js integration. Create `src/services/mlModel/tensorflowSetup.ts` (TF.js initialization), `src/services/mlModel/featureExtractor.ts` (feature engineering with 20–30 normalized features), `src/services/mlModel/modelStorage.ts` (model serialization/deserialization). Implement `train()`, `predict()`, `isTrained()`, `reset()`, `saveModel()`, `loadModel()`, `retrainInBackground()`. Build neural network: input layer (20–30 features), hidden layers (32 units ReLU, 16 units ReLU), output layer (3 units Softmax). Implement training with 80/20 split, 10–50 epochs, validation accuracy >= 70%. Implement model versioning (keep last 10 versions). Feature normalization with min/max tracking.
      Files: `src/services/mlModel/index.ts` (create), `src/services/mlModel/tensorflowSetup.ts` (create), `src/services/mlModel/featureExtractor.ts` (create), `src/services/mlModel/modelStorage.ts` (create), `package.json` (add @tensorflow/tfjs, @tensorflow/tfjs-react-native)
      Verify: Create 20+ training examples, train model, verify model saves to storage and loads correctly. Test inference on new feature vector, confirm prediction output with confidence scores. Verify retraining triggers after 5 new decisions.

- [x] 8. Implement activity log service in `src/services/activityLog/index.ts`. Create methods `logPermissionAccess()`, `getActivityLogs()` with filtering (appId, permissionId, actionTaken, time range, pagination), `exportLogs()` (CSV, JSON), `cleanupOldLogs()` (delete logs older than 30 days). Implement context capture (screen on, Wi-Fi, battery, time). Use virtual scrolling for large result sets. Implement export to Documents folder via expo-file-system.
      Files: `src/services/activityLog/index.ts` (create), `src/services/database/activityLogDao.ts` (extend/create if needed)
      Verify: Log 10+ permission access events with context, query with filters, verify correct results returned. Export logs to CSV and JSON, confirm files created in Documents with correct format.

---

## Phase 4: State Management (Zustand Stores)

- [x] 9. Create new app store in `src/store/appStore.ts`. Manage app scan results, UI state (isScanning, scanProgress, scanError, selectedApp), filter/sort state (sortBy, filterCategory, searchQuery). Implement async `startScan()` method that calls AppScanningService, updates progress, persists apps to SQLite, and updates Zustand state. Implement `selectApp()`, `clearScan()`, `setSortBy()`, `setFilter()`, `setSearchQuery()` methods.
      Files: `src/store/appStore.ts` (create)
      Verify: Import appStore in a test component, trigger startScan(), confirm Zustand state updates with progress, final app list, and no errors. Test filtering and sorting methods.

- [ ] 10. Enhance existing policy store in `src/store/policyStore.ts`. Remove all hardcoded SAMPLE_POLICIES. Add SQLite persistence: implement `initializePolicies()` to load policies from database on app startup, cache in Zustand, keep in sync. Implement `createPolicyFromDecision()` to create policy from user decision in prompt, trigger ML training. Implement `getPoliciesForApp()` and `getRecommendationForPermission()` (call ML model if no policy found). Ensure Zustand cache is always synced with SQLite.
      Files: `src/store/policyStore.ts` (modify)
      Verify: Create a policy via createPolicyFromDecision(), verify it's saved to SQLite and cached in Zustand. Load policies from database, confirm they populate Zustand store. Test recommendation retrieval for app+permission with and without ML model.

---

## Phase 5: UI Layer - Navigation & Screens (Part 1)

- [ ] 11. Create root navigation layout in `src/app/_layout.tsx` using Expo Router with Material Design 3 bottom tab navigation. Define 5 tabs: Dashboard, Scanner, Policies, Activity, Settings. Configure tab bar styling (colors, icons, active/inactive tint). Create tab navigator layout with common header configuration. Ensure proper navigation context setup.
      Files: `src/app/_layout.tsx` (create/modify), `src/app/(tabs)/_layout.tsx` (create if not exists)
      Verify: Run `npx @expo/agent-cli dev --ios` or `--android`, confirm app launches with 5 tabs visible at bottom, tabs are navigable by tapping, header displays correctly. No TypeScript errors.

- [ ] 12. Create Dashboard screen in `src/app/(tabs)/dashboard.tsx`. Display: (1) Key metrics cards (apps monitored, policies active, permission attempts last 24h, ML model status), (2) Quick action buttons (Scan, Review Pending, View Activity), (3) Permission distribution chart (pie or bar), (4) Recent activity feed (last 10 events), (5) Empty state if no apps scanned. Use Material Design 3 cards for metrics, NativeWind for styling. Implement `useFocusEffect()` to fetch fresh data from database. Use virtual scrolling for activity feed.
      Files: `src/app/(tabs)/dashboard.tsx` (create), `src/components/DashboardCard.tsx` (create), `src/components/ActivityFeedItem.tsx` (create)
      Verify: Render on-device, confirm all metrics display correctly with sample data from database. Confirm refresh on focus. Verify empty state shows when no apps scanned. Check Material Design 3 styling (colors, spacing, elevation).

- [ ] 13. Create App Scanner screen in `src/app/(tabs)/scanner.tsx`. Display: (1) Scan button with progress indicator during scan (circular progress 0–100%), (2) App list (lazy-loaded) with Material Design cards per app (icon, name, package ID, dangerous permissions count, total permissions), (3) Sort/filter toolbar (sort: name/permissions/last scanned, filter: all/dangerous/unmonitored, search bar). Implement tap-to-open app detail modal. Show empty state if no apps found. Use virtual scrolling (FlatList) for app list.
      Files: `src/app/(tabs)/scanner.tsx` (create), `src/components/AppCard.tsx` (create), `src/components/ScanProgress.tsx` (create)
      Verify: Render on-device, trigger scan, confirm progress updates and completes. Confirm app list displays with sorting and filtering working. Verify tap opens app detail modal. Check Material Design 3 styling.

- [ ] 14. Create App Detail modal in `src/app/app-detail.tsx`. Display 3 tabs: (1) Permissions (all permissions, dangerous first, grant status, color-coded), (2) Policies (existing policies with action badge, ML confidence, edit/delete, create new policy button), (3) Activity (recent permission access attempts, sorted by timestamp, pagination). Implement search/filter for permissions. Add "Create Policy" action button at bottom. Show Material Design 3 tabs and list items.
      Files: `src/app/app-detail.tsx` (create), `src/components/PermissionsList.tsx` (create), `src/components/PolicyList.tsx` (create), `src/components/ActivityLog.tsx` (create)
      Verify: Render on-device with sample app, confirm all 3 tabs display correct data, search/filter works, edit/delete buttons functional, action button navigates to policy builder. Check styling.

---

## Phase 6: UI Layer - Screens (Part 2)

- [ ] 15. Create Policy Builder multi-step screen in `src/app/policy-builder.tsx` using Material Design 3 Stepper. Implement 5 steps: (1) Select App (searchable list), (2) Select Permission (grouped by category, search), (3) Set Action (radio buttons: ALLOW/DENY/ASK/ASK_ONCE with descriptions), (4) Optional Conditions (toggles for time-based, Wi-Fi only, screen on only, quota with time picker and number inputs), (5) Review & Save (summary, ML suggestion if model trained, save/cancel buttons). Implement form validation with Zod schemas. Show inline errors. Trigger ML training on save.
      Files: `src/app/policy-builder.tsx` (create), `src/components/PolicyBuilderSteps.tsx` (create), `src/components/ConditionsForm.tsx` (create), `src/components/PolicyReview.tsx` (create)
      Verify: Render on-device, navigate through all 5 steps, fill in policy details, verify validation works (show errors for missing fields), save policy, confirm it's added to database and Zustand store. Verify ML suggestion displays when model is trained.

- [ ] 16. Create Policies list screen in `src/app/(tabs)/policies.tsx`. Display all existing policies in Material Design cards, grouped by app or permission category. Each card shows: app icon, permission, action badge (ALLOW/DENY/ASK), ML confidence (if available), conditions summary. Implement edit and delete actions (long-press or action menu). Implement search/filter by app or permission. Show "Create Policy" floating action button (FAB). Show empty state if no policies. Use virtual scrolling.
      Files: `src/app/(tabs)/policies.tsx` (create), `src/components/PolicyCard.tsx` (create)
      Verify: Render on-device with sample policies from database, confirm all cards display correct info. Test edit (open policy builder with pre-filled data) and delete. Test search/filter. Verify FAB navigates to policy builder.

- [ ] 17. Create Activity Monitor screen in `src/app/(tabs)/activity.tsx`. Display filtered and searchable activity log with: (1) Search box and filter chips (by app, permission type, action, time range), (2) Activity feed with lazy-loaded entries (virtual scrolling), (3) Pull-to-refresh. Each entry shows app icon, name, permission, action badge, timestamp. Implement tap to open detail view. Show loading skeleton while fetching. Implement empty state if no logs.
      Files: `src/app/(tabs)/activity.tsx` (create), `src/components/ActivityLogEntry.tsx` (create), `src/components/FilterChips.tsx` (create)
      Verify: Render on-device with sample activity logs from database, confirm filtering/search works, entries display correctly. Test tap to open detail modal. Verify pull-to-refresh updates list. Check virtual scrolling performance with 1,000+ entries.

- [ ] 18. Create Log Detail modal in `src/app/log-detail.tsx`. Display: (1) Event metadata (app name, icon, package ID, permission, action taken, timestamp, duration), (2) Context metadata in Material Design cards (screen on, Wi-Fi, signal strength, battery, time of day), (3) Associated policy (if exists) with view/edit option, (4) "Create/Update Policy" button. Implement data export option in menu (CSV, JSON, PDF if available).
      Files: `src/app/log-detail.tsx` (create), `src/components/ContextMetadata.tsx` (create)
      Verify: Render on-device, confirm all metadata displays correctly. Test policy view/edit and "Create/Update Policy" button navigation. Test export function (create CSV/JSON files in Documents folder).

---

## Phase 7: UI Layer - Settings & Components

- [ ] 19. Create Settings screen in `src/app/(tabs)/settings.tsx` with sections: (1) ML Model (training status, last trained timestamp, confidence threshold slider 0.5–1.0, "Retrain Now" button, "View Accuracy" link, "Delete Training Data" button with confirmation), (2) App Permissions (list system permissions PrivacyOS uses with status and open Settings button), (3) Data & Privacy (Export Data button, Clear All Data button with confirmation checkbox, backup status if applicable), (4) Appearance (theme selector: Light/Dark/System, font size selector), (5) About (version, build number, license/attributions link, feedback button). Use Material Design 3 list items, toggles, sliders, radio buttons, dialogs.
      Files: `src/app/(tabs)/settings.tsx` (create), `src/components/MLModelStatus.tsx` (create), `src/components/AppPermissionsList.tsx` (create), `src/components/DataPrivacySection.tsx` (create), `src/components/AppearanceSettings.tsx` (create)
      Verify: Render on-device, confirm all sections display correctly. Test confidence threshold slider, retrain button (async, shows toast). Test export/clear data with confirmation dialogs. Test theme/font size changes apply immediately. Verify system permissions list shows correct status.

- [ ] 20. Create reusable Material Design 3 component library in `src/components/`: (1) `Card.tsx` (elevated card with elevation, shadow, rounded corners), (2) `Button.tsx` (filled, outlined, text variants), (3) `Dialog.tsx` (confirmation, alert dialogs with Material Design layout), (4) `Chip.tsx` (filter/action chips), (5) `Badge.tsx` (permission/action badges with colors), (6) `Stepper.tsx` (multi-step form stepper), (7) `Slider.tsx` (range slider), (8) `ToggleSwitch.tsx` (boolean toggle). Use NativeWind for styling, @expo/ui for base components where available. Ensure consistency across app.
      Files: `src/components/Card.tsx`, `src/components/Button.tsx`, `src/components/Dialog.tsx`, `src/components/Chip.tsx`, `src/components/Badge.tsx`, `src/components/Stepper.tsx`, `src/components/Slider.tsx`, `src/components/ToggleSwitch.tsx` (all create)
      Verify: Create a test screen using all components, render on-device, confirm styling is correct and consistent, Material Design 3 tokens applied, all interactions work (tap, toggle, etc.).

---

## Phase 8: Utilities & Configuration

- [ ] 21. Create utility functions in `src/utils/`: (1) `formatter.ts` (format dates, permission names, app categories, activity actions), (2) `permissions.ts` (permission helpers, permission-to-category mapping, dangerous permission list), (3) `ml.ts` (ML utilities: feature normalization, model confidence threshold logic), (4) `validation.ts` (input validation helpers using Zod schemas). Implement permission mapping for cross-platform (Android ↔ iOS).
      Files: `src/utils/formatter.ts` (create), `src/utils/permissions.ts` (create), `src/utils/ml.ts` (create), `src/utils/validation.ts` (create)
      Verify: Test formatter functions with sample data (format date, permission names). Test permission helpers (dangerous list, category mapping, cross-platform mapping). Test ML utilities (normalize features, apply threshold). Run validation helpers on valid/invalid inputs.

- [ ] 22. Update `package.json` to add all required dependencies: (1) ML: `@tensorflow/tfjs@^4.0.0`, `@tensorflow/tfjs-react-native@^0.8.0`, (2) Charting: `react-native-svg@^13.0.0`, `victory-native@^36.0.0` (or `react-native-chart-kit`), (3) Background tasks: ensure `expo-task-manager` is available (may be in Expo), (4) Notifications: ensure `expo-notifications` is available, (5) File system: ensure `expo-file-system` is available. Use `npx @expo/agent-cli install <package>` for each to get Expo-compatible versions. Verify no duplicate versions. Run `npm install` or `bun install` to lock.
      Files: `package.json` (modify)
      Verify: Run `npm list` to confirm all dependencies installed correctly. Run `npx @expo/agent-cli status` to confirm app is compatible with Expo Go or needs development build.

- [ ] 23. Update `app.json` to add native module plugins and permissions. Configure: (1) Plugins for `expo-router`, `expo-splash-screen`, `expo-task-manager`, `expo-notifications`, `expo-file-system`, `@react-native-async-storage/async-storage`, (2) Android permissions: `QUERY_ALL_PACKAGES`, `READ_LOGS`, `CAMERA`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, (3) iOS infoPlist: camera, photo library, local network usage descriptions. Ensure package name is `com.anonymous.PrivacyOS` (Android). Verify no duplicate config.
      Files: `app.json` (modify)
      Verify: Run `npx @expo/agent-cli status` to confirm plugins are recognized. Build for Android and iOS to confirm no config errors.

---

## Phase 9: Integration & Testing

- [ ] 24. Create unit tests for core services: (1) `src/services/__tests__/database.test.ts` (test SQLite queries, schema creation), (2) `src/services/__tests__/policyEnforcement.test.ts` (test policy evaluation with different actions and conditions), (3) `src/services/__tests__/mlModel.test.ts` (test model training, inference, feature extraction), (4) `src/services/__tests__/appScanning.test.ts` (mock native module, test app scanning). Use Vitest or Jest. Aim for 60+ test cases covering happy paths and error cases.
      Files: `src/services/__tests__/database.test.ts`, `src/services/__tests__/policyEnforcement.test.ts`, `src/services/__tests__/mlModel.test.ts`, `src/services/__tests__/appScanning.test.ts` (all create)
      Verify: Run `npm test` or `bun test`, confirm all 60+ test cases pass. Verify coverage for critical business logic.

- [ ] 25. Create integration tests for critical flows: (1) `src/__tests__/appScanFlow.test.ts` (scan apps, verify SQLite persistence, Zustand update), (2) `src/__tests__/policyCreationFlow.test.ts` (create policy, verify database and store sync, ML training trigger), (3) `src/__tests__/permissionMonitoringFlow.test.ts` (simulate permission request, verify enforcement, logging), (4) `src/__tests__/dashboardUpdateFlow.test.ts` (verify dashboard data fetching on focus). Aim for 20+ integration test cases.
      Files: `src/__tests__/appScanFlow.test.ts`, `src/__tests__/policyCreationFlow.test.ts`, `src/__tests__/permissionMonitoringFlow.test.ts`, `src/__tests__/dashboardUpdateFlow.test.ts` (all create)
      Verify: Run all integration tests, confirm they pass. Verify real data flows from UI through services to database and back to UI.

- [ ] 26. Create UI snapshot tests for all screens: (1) `src/app/(tabs)/__tests__/dashboard.test.tsx`, (2) `src/app/(tabs)/__tests__/scanner.test.tsx`, (3) `src/app/(tabs)/__tests__/policies.test.tsx`, (4) `src/app/(tabs)/__tests__/activity.test.tsx`, (5) `src/app/(tabs)/__tests__/settings.test.tsx`, (6) `src/app/__tests__/policy-builder.test.tsx`. Use React Native Testing Library for rendering and interactions. Test that screens render, buttons trigger actions, lists display data. Aim for 30+ UI test cases.
      Files: `src/app/(tabs)/__tests__/dashboard.test.tsx`, `src/app/(tabs)/__tests__/scanner.test.tsx`, etc. (all create)
      Verify: Run all UI tests, confirm they pass. Verify snapshots are captured correctly for future regression detection.

---

## Phase 10: Final Integration & Verification

- [ ] 27. Cross-module integration test: Simulate complete user journey (1) App launch → load policies from SQLite → display dashboard, (2) User taps Scan → scan apps → store in SQLite → update dashboard, (3) User creates policy → policy stored → ML training triggered → recommendation shown next time, (4) Permission request → enforced via policy or ML → logged → activity shown in Activity Monitor. Run on physical Android device and iOS simulator.
      Files: Integration test script (can be in existing test file or E2E test)
      Verify: Execute full user journey on-device without crashes. Confirm data persists across app restarts. Verify all screens navigate correctly. Confirm Material Design 3 styling is consistent. No TypeScript errors.

- [ ] 28. Final code quality and documentation: (1) Run `npx @expo/agent-cli lint` and fix all linting issues. (2) Run `npx @expo/agent-cli typecheck` and fix all TypeScript errors (strict mode). (3) Add JSDoc comments to all exported functions and services. (4) Create `src/README.md` documenting folder structure, service layer architecture, state management pattern, usage examples. (5) Add inline comments to complex business logic (ML feature extraction, policy condition evaluation).
      Files: `src/README.md` (create), all services and components (modify to add JSDoc/comments)
      Verify: Run `npx @expo/agent-cli lint` with 0 warnings/errors. Run `npx @expo/agent-cli typecheck` with 0 errors. Verify README is clear and complete. Confirm JSDoc comments are present for all public APIs.

- [ ] 29. Smoke test and build verification: (1) Run `npx @expo/agent-cli dev --android` to launch on Android emulator, confirm app starts, all screens are navigable, permissions scanning works, policies can be created, activity logs populate. (2) Run `npx @expo/agent-cli smoke --android` to generate screenshot and verify UI matches Material Design 3 spec. (3) Build web export via `npm run build` and verify no errors. (4) Verify app works offline (database queries work without network). (5) Test error scenarios (app uninstalled during scan, permission denied, database locked).
      Files: None (verification only)
      Verify: App launches successfully on Android emulator. All screens render with Material Design 3 styling. App handles errors gracefully. Screenshots show professional UI. Build completes without errors.

- [ ] 30. Final commit and push to GitHub: (1) Stage all changes via `git add .` (verify no .env or secrets included). (2) Create meaningful commit message: "feat: Implement production-grade PrivacyOS with SQLite persistence, ML model, Material Design 3 UI, and real-time monitoring". (3) Commit locally: `git commit -m "..."`. (4) Verify git log shows the commit. (5) Do NOT push yet (awaiting approval/final checks). Files can be reviewed before push.
      Files: All implementation files
      Verify: `git log --oneline` shows the new commit. `git status` shows working tree clean. All changes are staged correctly.

---

## Notes on Decomposition

This work does **not** decompose into separate independent features. Each phase depends on the previous one:
- Phases 1-3 (data, services, ML) are foundations for Phases 4-7 (UI and state management).
- Phase 4 (Zustand stores) must exist before UI screens can consume them.
- UI screens (Phases 5-7) depend on all services being available.
- Phase 8 (utilities) supports all previous phases.
- Phase 9-10 (testing, verification) depend on all implementation.

The workflow's existing loop (implement + review) is appropriate for this cohesive implementation.

