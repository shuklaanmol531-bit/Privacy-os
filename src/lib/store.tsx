import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Alert, AppState, Platform } from "react-native";
import Guard, { type DeviceApp, type Status } from "../../modules/privacy-guard";
import { groupPermissions } from "./categories";

/** package name -> category ids the user wants blocked */
export type Rules = Record<string, string[]>;

type Store = {
  apps: DeviceApp[];
  rules: Rules;
  status: Status | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setRule: (app: DeviceApp, categoryId: string, blocked: boolean) => Promise<void>;
  release: () => Promise<void>;
};

const KEY = "privacyos.rules.v1";
const Context = createContext<Store | null>(null);

const namesFor = (app: DeviceApp, categoryId: string) =>
  groupPermissions(app)
    .find((g) => g.category.id === categoryId)
    ?.permissions.map((p) => p.name) ?? [];

/** Re-apply saved rules, e.g. after an app was reinstalled or enforcement was just enabled. */
async function enforce(apps: DeviceApp[], rules: Rules): Promise<boolean> {
  let changed = false;
  if (!Guard) return changed;
  
  for (const app of apps) {
    for (const categoryId of rules[app.packageName] ?? []) {
      const open = groupPermissions(app)
        .find((g) => g.category.id === categoryId)
        ?.permissions.filter((p) => p.state !== "denied");
      if (open?.length) {
        const names = open.map((p) => p.name);
        const failed = await Guard!.setBlocked(app.packageName, names, true);
        changed ||= failed.length < names.length;
      }
    }
  }
  return changed;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [apps, setApps] = useState<DeviceApp[]>([]);
  const [rules, setRules] = useState<Rules>({});
  const [status, setStatus] = useState<Status | null>(null);
  const isWeb = Platform.OS === "web";
  const [loading, setLoading] = useState(!isWeb && Guard !== null);
  const [error, setError] = useState<string | null>(null);
  const rulesRef = useRef<Rules>({});
  const loaded = useRef<Promise<void> | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const loadRules = () =>
    (loaded.current ??= AsyncStorage.getItem(KEY).then((raw) => {
      rulesRef.current = raw ? (JSON.parse(raw) as Rules) : {};
      setRules(rulesRef.current);
    }));

  // Scans and permission changes run one at a time, so a running scan cannot undo a change
  const serial = useCallback((task: () => Promise<void>) => {
    const run = queue.current.then(task);
    queue.current = run.catch(() => {});
    return run;
  }, []);

  const refresh = useCallback(() => {
    return serial(async () => {
      if (!Guard || isWeb) return;
      setLoading(true);
      try {
        await loadRules();
        const nextStatus = await Guard.getStatus();
        let list = await Guard.listApps();
        if (nextStatus.isDeviceOwner && (await enforce(list, rulesRef.current))) {
          list = await Guard.listApps();
        }
        list.sort((a, b) => a.label.localeCompare(b.label));
        setStatus(nextStatus);
        setApps(list);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    });
  }, [serial, isWeb]);

  // Rescan whenever the user returns to the app (for example from Settings)
  useEffect(() => {
    if (!isWeb) {
      refresh();
      const sub = AppState.addEventListener("change", (s) => {
        if (s === "active") refresh();
      });
      return () => sub.remove();
    }
  }, [refresh, isWeb]);

  const setRule = async (app: DeviceApp, categoryId: string, blocked: boolean) => {
    if (!Guard || isWeb) return;
    try {
      await loadRules();
      const current = new Set(rulesRef.current[app.packageName] ?? []);
      if (blocked) current.add(categoryId);
      else current.delete(categoryId);
      const next = { ...rulesRef.current, [app.packageName]: [...current] };
      if (current.size === 0) delete next[app.packageName];
      rulesRef.current = next;
      setRules(next);
      await AsyncStorage.setItem(KEY, JSON.stringify(next));

      if (status?.isDeviceOwner) {
        let failed: string[] = [];
        await serial(async () => {
          failed = await Guard!.setBlocked(app.packageName, namesFor(app, categoryId), blocked);
        });
        if (failed.length) {
          Alert.alert("Android refused", `${app.label} does not allow this permission to be changed remotely.`);
        }
        await refresh();
      } else if (blocked && groupPermissions(app).some((g) => g.category.id === categoryId && g.permissions.some((p) => p.granted))) {
        Alert.alert(
          "Turn it off in Settings",
          `Open ${app.label}'s settings, tap Permissions and switch it off. PrivacyOS checks it when you come back.`,
          [
            { text: "Later", style: "cancel" },
            { text: "Open Settings", onPress: () => void Guard!.openAppSettings(app.packageName) },
          ]
        );
      }
    } catch (e) {
      Alert.alert("Could not apply the rule", e instanceof Error ? e.message : String(e));
    }
  };

  const release = async () => {
    if (!Guard || isWeb) return;
    try {
      // Clear rules first so the next scan does not re-apply them
      rulesRef.current = {};
      setRules({});
      await AsyncStorage.removeItem(KEY);
      await serial(() => Guard!.release());
      await refresh();
    } catch (e) {
      Alert.alert("Could not release control", e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <Context.Provider value={{ apps, rules, status, loading, error, refresh, setRule, release }}>
      {children}
    </Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("StoreProvider missing");
  return store;
}
