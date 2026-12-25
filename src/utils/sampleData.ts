import { Application, PrivacyPolicy, ApplicationCategory, PolicyAction, PolicyStatus } from "@/types";

/**
 * Sample application catalogue
 * This is clearly labelled as sample data
 */
export const SAMPLE_APPLICATIONS: Application[] = [
  {
    id: "app-1",
    name: "ChatGPT",
    category: ApplicationCategory.AI,
    platformAvailability: ["ios", "android"],
    icon: "🤖",
    supportedPermissions: ["location", "camera", "microphone", "photos"],
  },
  {
    id: "app-2",
    name: "Instagram",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "📷",
    supportedPermissions: ["camera", "photos", "contacts", "location"],
  },
  {
    id: "app-3",
    name: "Gmail",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "✉️",
    supportedPermissions: ["contacts", "calendar", "notifications"],
  },
  {
    id: "app-4",
    name: "Slack",
    category: ApplicationCategory.MESSAGING,
    platformAvailability: ["ios", "android"],
    icon: "💬",
    supportedPermissions: ["microphone", "camera", "notifications", "contacts"],
  },
  {
    id: "app-5",
    name: "Google Maps",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "🗺️",
    supportedPermissions: ["location", "camera"],
  },
  {
    id: "app-6",
    name: "Spotify",
    category: ApplicationCategory.UTILITY,
    platformAvailability: ["ios", "android"],
    icon: "🎵",
    supportedPermissions: ["notifications", "microphone"],
  },
  {
    id: "app-7",
    name: "OneDrive",
    category: ApplicationCategory.PRODUCTIVITY,
    platformAvailability: ["ios", "android"],
    icon: "☁️",
    supportedPermissions: ["photos", "files", "notifications"],
  },
  {
    id: "app-8",
    name: "TikTok",
    category: ApplicationCategory.SOCIAL_MEDIA,
    platformAvailability: ["ios", "android"],
    icon: "🎬",
    supportedPermissions: ["camera", "microphone", "photos", "location"],
  },
];

/**
 * Sample policies for demonstration
 */
export const SAMPLE_POLICIES: PrivacyPolicy[] = [
  {
    id: "policy-1",
    naturalLanguageInput: "Don't allow ChatGPT to access my location",
    applicationId: "app-1",
    permission: "location",
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    notes:
      "iOS: Settings > ChatGPT > Location > Never\nAndroid: Settings > Apps > ChatGPT > Permissions > Location > Don't allow",
  },
  {
    id: "policy-2",
    naturalLanguageInput: "Block Instagram from accessing my contacts",
    applicationId: "app-2",
    permission: "contacts",
    action: PolicyAction.BLOCK,
    status: PolicyStatus.VERIFIED,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    notes:
      "iOS: Settings > Instagram > Contacts > Never\nAndroid: Settings > Apps > Instagram > Permissions > Contacts > Don't allow",
  },
];
