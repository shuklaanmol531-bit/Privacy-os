import { requireOptionalNativeModule } from "expo";

export type Permission = { name: string; granted: boolean; state: "default" | "granted" | "denied" };
export type DeviceApp = {
  packageName: string;
  label: string;
  version: string;
  isSystem: boolean;
  targetSdk: number;
  permissions: Permission[];
};
export type Status = { isDeviceOwner: boolean; sdk: number; adminComponent: string };

type PrivacyGuard = {
  getStatus(): Promise<Status>;
  listApps(): Promise<DeviceApp[]>;
  getIcon(packageName: string): Promise<string | null>;
  setBlocked(packageName: string, permissions: string[], blocked: boolean): Promise<string[]>;
  openAppSettings(packageName: string): Promise<void>;
  release(): Promise<void>;
};

/** null on iOS, web and Expo Go */
export default requireOptionalNativeModule<PrivacyGuard>("PrivacyGuard");
