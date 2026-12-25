import { PermissionType, type Permission } from "../types/permission";

/**
 * Permission metadata
 * Defines descriptions and platform availability for each permission type
 */
export const PERMISSION_METADATA: Record<PermissionType, Permission> = {
  [PermissionType.LOCATION]: {
    type: PermissionType.LOCATION,
    platform: "ios",
    description:
      "Access to device location (GPS, network-based, Bluetooth beacons)",
    dangerous: true,
  },
  [PermissionType.CAMERA]: {
    type: PermissionType.CAMERA,
    platform: "ios",
    description: "Access to device camera",
    dangerous: true,
  },
  [PermissionType.MICROPHONE]: {
    type: PermissionType.MICROPHONE,
    platform: "ios",
    description: "Access to device microphone for audio recording",
    dangerous: true,
  },
  [PermissionType.PHOTOS]: {
    type: PermissionType.PHOTOS,
    platform: "ios",
    description: "Access to photos and videos in Photo Library",
    dangerous: true,
  },
  [PermissionType.CONTACTS]: {
    type: PermissionType.CONTACTS,
    platform: "ios",
    description: "Access to contact information and address book",
    dangerous: true,
  },
  [PermissionType.CALENDAR]: {
    type: PermissionType.CALENDAR,
    platform: "ios",
    description: "Access to calendar and event information",
    dangerous: true,
  },
  [PermissionType.NOTIFICATIONS]: {
    type: PermissionType.NOTIFICATIONS,
    platform: "ios",
    description: "Permission to send notifications to the user",
    dangerous: false,
  },
  [PermissionType.FILES]: {
    type: PermissionType.FILES,
    platform: "ios",
    description: "Access to files on the device",
    dangerous: true,
  },
  [PermissionType.CLIPBOARD]: {
    type: PermissionType.CLIPBOARD,
    platform: "ios",
    description: "Access to clipboard content",
    dangerous: true,
  },
  [PermissionType.CALENDAR_READ]: {
    type: PermissionType.CALENDAR_READ,
    platform: "android",
    description: "Permission to read calendar events",
    dangerous: true,
  },
  [PermissionType.CALENDAR_WRITE]: {
    type: PermissionType.CALENDAR_WRITE,
    platform: "android",
    description: "Permission to create, modify, or delete calendar events",
    dangerous: true,
  },
};

/**
 * Platform-specific permission availability
 * Maps which permissions are available on each platform
 */
export const PLATFORM_PERMISSIONS: Record<string, PermissionType[]> = {
  ios: [
    PermissionType.LOCATION,
    PermissionType.CAMERA,
    PermissionType.MICROPHONE,
    PermissionType.PHOTOS,
    PermissionType.CONTACTS,
    PermissionType.CALENDAR,
    PermissionType.NOTIFICATIONS,
    PermissionType.FILES,
    PermissionType.CLIPBOARD,
  ],
  android: [
    PermissionType.LOCATION,
    PermissionType.CAMERA,
    PermissionType.MICROPHONE,
    PermissionType.PHOTOS,
    PermissionType.CONTACTS,
    PermissionType.CALENDAR,
    PermissionType.CALENDAR_READ,
    PermissionType.CALENDAR_WRITE,
    PermissionType.NOTIFICATIONS,
    PermissionType.FILES,
  ],
};

/**
 * Dangerous permissions that require special handling
 */
export const DANGEROUS_PERMISSIONS: PermissionType[] = [
  PermissionType.LOCATION,
  PermissionType.CAMERA,
  PermissionType.MICROPHONE,
  PermissionType.PHOTOS,
  PermissionType.CONTACTS,
  PermissionType.CALENDAR,
  PermissionType.FILES,
  PermissionType.CLIPBOARD,
  PermissionType.CALENDAR_READ,
  PermissionType.CALENDAR_WRITE,
];

/**
 * Get permission metadata by type
 */
export const getPermissionMetadata = (
  permissionType: PermissionType
): Permission | undefined => {
  return PERMISSION_METADATA[permissionType];
};

/**
 * Check if a permission is available on a specific platform
 */
export const isPermissionAvailableOnPlatform = (
  permissionType: PermissionType,
  platform: "ios" | "android"
): boolean => {
  return PLATFORM_PERMISSIONS[platform]?.includes(permissionType) ?? false;
};

/**
 * Get all permissions available on a platform
 */
export const getPermissionsForPlatform = (
  platform: "ios" | "android"
): PermissionType[] => {
  return PLATFORM_PERMISSIONS[platform] ?? [];
};

/**
 * Check if a permission is considered dangerous
 */
export const isDangerousPermission = (
  permissionType: PermissionType
): boolean => {
  return DANGEROUS_PERMISSIONS.includes(permissionType);
};
