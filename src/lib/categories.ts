import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";
import type { DeviceApp, Permission } from "../../modules/privacy-guard";

export type Category = {
  id: string;
  label: string;
  icon: ComponentProps<typeof Ionicons>["name"];
  match: RegExp;
};

export const CATEGORIES: Category[] = [
  { id: "location", label: "Location", icon: "location", match: /LOCATION$/ },
  { id: "camera", label: "Camera", icon: "camera", match: /\.CAMERA$/ },
  { id: "microphone", label: "Microphone", icon: "mic", match: /RECORD_AUDIO$/ },
  { id: "contacts", label: "Contacts", icon: "people", match: /_CONTACTS$|GET_ACCOUNTS$/ },
  { id: "sms", label: "SMS", icon: "chatbubble", match: /_SMS$|_MMS$|_WAP_PUSH$/ },
  { id: "calls", label: "Call logs", icon: "time", match: /CALL_LOG$|OUTGOING_CALLS$/ },
  { id: "phone", label: "Phone", icon: "call", match: /PHONE_|CALL_PHONE$|ANSWER_|VOICEMAIL$|USE_SIP$/ },
  { id: "files", label: "Photos & files", icon: "images", match: /MEDIA|EXTERNAL_STORAGE$/ },
  { id: "calendar", label: "Calendar", icon: "calendar", match: /_CALENDAR$/ },
  { id: "nearby", label: "Nearby devices", icon: "bluetooth", match: /BLUETOOTH_|NEARBY_|UWB_|RANGING$/ },
  { id: "activity", label: "Body & activity", icon: "walk", match: /BODY_SENSORS|ACTIVITY_RECOGNITION|\.health\./ },
  { id: "notifications", label: "Notifications", icon: "notifications", match: /POST_NOTIFICATIONS$/ },
];

const OTHER: Category = { id: "other", label: "Other sensitive access", icon: "key", match: /.*/ };

// ACCESS_MEDIA_LOCATION is about photo metadata, so it belongs with files
export function categoryOf(permission: string): Category {
  if (permission.endsWith("ACCESS_MEDIA_LOCATION")) return CATEGORIES.find((c) => c.id === "files")!;
  return CATEGORIES.find((c) => c.match.test(permission)) ?? OTHER;
}

export function groupPermissions(app: DeviceApp): { category: Category; permissions: Permission[] }[] {
  return [...CATEGORIES, OTHER]
    .map((category) => ({
      category,
      permissions: app.permissions.filter((p) => categoryOf(p.name).id === category.id),
    }))
    .filter((g) => g.permissions.length > 0);
}

/** enforced: locked by Android. off: not granted now. pending: you want it blocked but it is still on. */
export type AccessState = "enforced" | "off" | "pending" | "allowed";

export function accessState(permissions: Permission[], ruled: boolean): AccessState {
  if (ruled && permissions.every((p) => p.state === "denied")) return "enforced";
  if (permissions.some((p) => p.granted)) return ruled ? "pending" : "allowed";
  return "off";
}
