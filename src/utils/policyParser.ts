import { PermissionType, PolicyAction } from "@/types";
import { SAMPLE_APPLICATIONS } from "@/constants";

export interface ParseResult {
  appName: string | null;
  permission: PermissionType | null;
  action: PolicyAction | null;
  confidence: number;
  errors: string[];
}

/**
 * Local rule-based parser for natural language privacy policy input
 * Extracts: application name, permission type, and action (allow/block)
 */
export function parseNaturalLanguagePolicy(input: string): ParseResult {
  const errors: string[] = [];
  let appName: string | null = null;
  let permission: PermissionType | null = null;
  let action: PolicyAction | null = null;
  let confidence = 0;

  const lowerInput = input.toLowerCase().trim();

  // Find app name
  for (const app of SAMPLE_APPLICATIONS) {
    const appNameLower = app.name.toLowerCase();
    if (
      lowerInput.includes(appNameLower) ||
      lowerInput.includes(app.id.split("-")[0]?.toLowerCase() || "")
    ) {
      appName = app.name;
      confidence += 0.3;
      break;
    }
  }

  if (!appName) {
    errors.push("Could not identify an app. Please mention a specific app name.");
  }

  // Find permission - using lowercase enum values
  const permissionKeywords: Record<string, string[]> = {
    location: ["location", "gps", "coordinates"],
    camera: ["camera", "video", "recording"],
    microphone: ["microphone", "audio", "sound"],
    contacts: ["contacts", "address book", "phonebook"],
    calendar: ["calendar", "events", "schedule"],
    photos: ["photos", "photos", "gallery", "images", "pictures"],
    files: ["files", "documents", "storage", "read files"],
    notifications: ["notifications", "alerts"],
    clipboard: ["clipboard"],
    calendar_read: ["read calendar"],
    calendar_write: ["write calendar"],
  };

  for (const [permKey, keywords] of Object.entries(permissionKeywords)) {
    if (keywords.some((keyword) => lowerInput.includes(keyword))) {
      // Convert to PermissionType enum value
      permission = permKey as PermissionType;
      confidence += 0.3;
      break;
    }
  }

  if (!permission) {
    errors.push("Could not identify a permission type. Mention one: location, camera, microphone, contacts, calendar, photos, files, clipboard, or notifications.");
  }

  // Find action
  const blockKeywords = ["block", "prevent", "don't", "do not", "not allow", "deny", "restrict", "revoke"];
  const allowKeywords = ["allow", "permit", "enable", "grant", "access"];

  if (blockKeywords.some((kw) => lowerInput.includes(kw))) {
    action = PolicyAction.BLOCK;
    confidence += 0.4;
  } else if (allowKeywords.some((kw) => lowerInput.includes(kw))) {
    action = PolicyAction.ALLOW;
    confidence += 0.4;
  } else {
    errors.push("Could not determine the action. Use 'allow' or 'block'.");
  }

  return {
    appName,
    permission,
    action,
    confidence,
    errors,
  };
}

/**
 * Find the matching app object from SAMPLE_APPLICATIONS
 */
export function findAppByName(appName: string): any {
  return SAMPLE_APPLICATIONS.find(
    (app) =>
      app.name.toLowerCase() === appName.toLowerCase() ||
      app.id.toLowerCase().includes(appName.toLowerCase())
  );
}
