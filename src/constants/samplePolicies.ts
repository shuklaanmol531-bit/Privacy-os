import { PrivacyPolicy, PolicyAction, PolicyStatus } from "../types/policy";
import { PermissionType } from "../types/permission";

/**
 * Sample privacy policies
 * Demonstrates different policy scenarios and enforcement patterns
 */

export const SAMPLE_POLICIES: PrivacyPolicy[] = [
  // Policy 1: Block ChatGPT from location access
  {
    id: "policy_001",
    naturalLanguageInput: "Don't allow ChatGPT to access my location.",
    applicationId: "app_chatgpt",
    permission: PermissionType.LOCATION,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
    notes: "User requested to prevent location tracking by AI assistant",
  },

  // Policy 2: Allow Instagram photos only on demand
  {
    id: "policy_002",
    naturalLanguageInput: "Let Instagram access my photos, but only when I ask.",
    applicationId: "app_instagram",
    permission: PermissionType.PHOTOS,
    action: PolicyAction.ALLOW_ON_DEMAND,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-14"),
    updatedAt: new Date("2024-01-14"),
    notes: "User prefers granular control over photo access for privacy",
  },

  // Policy 3: Block TikTok from accessing contacts
  {
    id: "policy_003",
    naturalLanguageInput: "Block TikTok from accessing my contacts.",
    applicationId: "app_tiktok",
    permission: PermissionType.CONTACTS,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.NEEDS_USER_ACTION,
    createdAt: new Date("2024-01-13"),
    updatedAt: new Date("2024-01-15"),
    notes:
      "User needs to verify this in iOS Settings. iOS requires manual verification.",
  },

  // Policy 4: Allow microphone for Telegram only when needed
  {
    id: "policy_004",
    naturalLanguageInput: "Allow microphone access for Telegram only when needed.",
    applicationId: "app_telegram",
    permission: PermissionType.MICROPHONE,
    action: PolicyAction.ALLOW_ON_DEMAND,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-12"),
    notes: "Microphone access controlled through OS settings",
  },

  // Policy 5: Block all AI apps from camera access
  {
    id: "policy_005",
    naturalLanguageInput:
      "Don't allow any AI applications to access my camera.",
    applicationId: "app_chatgpt",
    permission: PermissionType.CAMERA,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-11"),
    updatedAt: new Date("2024-01-11"),
    notes: "First policy for ChatGPT camera - applies to other AI apps too",
  },

  // Policy 6: Block Facebook from location tracking
  {
    id: "policy_006",
    naturalLanguageInput: "Prevent Facebook from tracking my location.",
    applicationId: "app_facebook",
    permission: PermissionType.LOCATION,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-10"),
    notes: "Location tracking disabled for privacy protection",
  },

  // Policy 7: Allow Google Maps location access
  {
    id: "policy_007",
    naturalLanguageInput: "Allow Google Maps to always use my location.",
    applicationId: "app_maps",
    permission: PermissionType.LOCATION,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-09"),
    updatedAt: new Date("2024-01-09"),
    notes: "Maps needs location for navigation functionality",
  },

  // Policy 8: Block LinkedIn from accessing camera
  {
    id: "policy_008",
    naturalLanguageInput: "Don't allow LinkedIn to access my camera.",
    applicationId: "app_linkedin",
    permission: PermissionType.CAMERA,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.PENDING_VERIFICATION,
    createdAt: new Date("2024-01-08"),
    updatedAt: new Date("2024-01-15"),
    notes: "Policy created but OS verification is pending",
  },

  // Policy 9: Block TikTok from accessing microphone
  {
    id: "policy_009",
    naturalLanguageInput: "Block TikTok from accessing my microphone.",
    applicationId: "app_tiktok",
    permission: PermissionType.MICROPHONE,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-07"),
    updatedAt: new Date("2024-01-07"),
    notes: "Microphone access revoked for privacy",
  },

  // Policy 10: Block Twitter from clipboard access
  {
    id: "policy_010",
    naturalLanguageInput: "Don't allow Twitter to access my clipboard.",
    applicationId: "app_twitter",
    permission: PermissionType.CLIPBOARD,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.UNSUPPORTED,
    createdAt: new Date("2024-01-06"),
    updatedAt: new Date("2024-01-15"),
    notes: "Clipboard access control is unsupported on Android",
  },

  // Policy 11: Allow WhatsApp access to contacts
  {
    id: "policy_011",
    naturalLanguageInput: "Allow WhatsApp to access my contacts.",
    applicationId: "app_whatsapp",
    permission: PermissionType.CONTACTS,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),
    notes: "Contacts access is essential for WhatsApp functionality",
  },

  // Policy 12: Allow Slack camera access only once
  {
    id: "policy_012",
    naturalLanguageInput: "Allow Slack to use my camera just once.",
    applicationId: "app_slack",
    permission: PermissionType.CAMERA,
    action: PolicyAction.ALLOW_ONCE,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-04"),
    updatedAt: new Date("2024-01-04"),
    notes: "Single use permission for video call setup",
  },

  // Policy 13: Block Discord from accessing photos
  {
    id: "policy_013",
    naturalLanguageInput: "Block Discord from accessing my photos.",
    applicationId: "app_discord",
    permission: PermissionType.PHOTOS,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.FAILED,
    createdAt: new Date("2024-01-03"),
    updatedAt: new Date("2024-01-15"),
    notes:
      "Policy failed - Discord may require this permission to function",
  },

  // Policy 14: Allow Microsoft Teams microphone
  {
    id: "policy_014",
    naturalLanguageInput: "Let Microsoft Teams use my microphone for calls.",
    applicationId: "app_msteams",
    permission: PermissionType.MICROPHONE,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
    notes: "Microphone required for video conferencing",
  },

  // Policy 15: Block PayPal location access
  {
    id: "policy_015",
    naturalLanguageInput: "Prevent PayPal from accessing my location.",
    applicationId: "app_paypal",
    permission: PermissionType.LOCATION,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    notes: "Location is not required for payment processing",
  },

  // Policy 16: Allow Fitbit notifications
  {
    id: "policy_016",
    naturalLanguageInput: "Allow Fitbit to send me notifications.",
    applicationId: "app_fitbit",
    permission: PermissionType.NOTIFICATIONS,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2023-12-31"),
    updatedAt: new Date("2023-12-31"),
    notes: "User wants fitness reminders and notifications",
  },

  // Policy 17: Block Strava from calendar access
  {
    id: "policy_017",
    naturalLanguageInput: "Don't allow Strava to access my calendar.",
    applicationId: "app_strava",
    permission: PermissionType.CALENDAR,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.PENDING_VERIFICATION,
    createdAt: new Date("2023-12-30"),
    updatedAt: new Date("2023-12-30"),
    notes: "Verification pending - awaiting user confirmation",
  },

  // Policy 18: Allow Notion file access
  {
    id: "policy_018",
    naturalLanguageInput: "Let Notion access my files for document sync.",
    applicationId: "app_notion",
    permission: PermissionType.FILES,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2023-12-29"),
    updatedAt: new Date("2023-12-29"),
    notes: "File access essential for Notion document storage",
  },

  // Policy 19: Block Snapchat clipboard access
  {
    id: "policy_019",
    naturalLanguageInput: "Block Snapchat from accessing my clipboard.",
    applicationId: "app_snapchat",
    permission: PermissionType.CLIPBOARD,
    action: PolicyAction.BLOCK,
    status: PolicyStatus.UNSUPPORTED,
    createdAt: new Date("2023-12-28"),
    updatedAt: new Date("2023-12-28"),
    notes: "Clipboard restrictions vary by iOS version",
  },

  // Policy 20: Allow Signal full permission access
  {
    id: "policy_020",
    naturalLanguageInput:
      "Allow Signal to access camera, microphone, and photos.",
    applicationId: "app_signal",
    permission: PermissionType.CAMERA,
    action: PolicyAction.ALLOW,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date("2023-12-27"),
    updatedAt: new Date("2023-12-27"),
    notes: "Secure messaging requires camera and microphone for calls",
  },
];

/**
 * Get policies by application ID
 */
export const getPoliciesByApplicationId = (
  applicationId: string
): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter((policy) => policy.applicationId === applicationId);
};

/**
 * Get policies by status
 */
export const getPoliciesByStatus = (status: PolicyStatus): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter((policy) => policy.status === status);
};

/**
 * Get policies by action
 */
export const getPoliciesByAction = (action: PolicyAction): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter((policy) => policy.action === action);
};

/**
 * Get policies by permission
 */
export const getPoliciesByPermission = (
  permission: PermissionType
): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter((policy) => policy.permission === permission);
};

/**
 * Get statistics about sample policies
 */
export const getPoliciesStats = () => {
  const stats = {
    total: SAMPLE_POLICIES.length,
    byStatus: {} as Record<PolicyStatus, number>,
    byAction: {} as Record<PolicyAction, number>,
    byPermission: {} as Record<string, number>,
  };

  SAMPLE_POLICIES.forEach((policy) => {
    // Count by status
    stats.byStatus[policy.status] = (stats.byStatus[policy.status] || 0) + 1;

    // Count by action
    stats.byAction[policy.action] = (stats.byAction[policy.action] || 0) + 1;

    // Count by permission
    stats.byPermission[policy.permission] =
      (stats.byPermission[policy.permission] || 0) + 1;
  });

  return stats;
};

/**
 * Get recently created policies
 */
export const getRecentPolicies = (count: number = 5): PrivacyPolicy[] => {
  return [...SAMPLE_POLICIES]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, count);
};

/**
 * Get policies requiring user action
 */
export const getPoliciesRequiringAction = (): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter(
    (policy) => policy.status === PolicyStatus.NEEDS_USER_ACTION
  );
};

/**
 * Get verified policies
 */
export const getVerifiedPolicies = (): PrivacyPolicy[] => {
  return SAMPLE_POLICIES.filter(
    (policy) => policy.status === PolicyStatus.VERIFIED
  );
};

/**
 * Find policy by ID
 */
export const findPolicyById = (id: string): PrivacyPolicy | undefined => {
  return SAMPLE_POLICIES.find((policy) => policy.id === id);
};
