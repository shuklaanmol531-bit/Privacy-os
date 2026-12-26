import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState, type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { Platform } from "react-native";
import Guard, { type DeviceApp } from "../../modules/privacy-guard";
import { categoryOf } from "../lib/categories";

export const C = {
  bg: "#F4F6FB",
  card: "#FFFFFF",
  ink: "#0F172A",
  muted: "#64748B",
  line: "#E2E8F0",
  brand: "#4F46E5",
  brandSoft: "#EEF2FF",
  navy: "#111936",
  green: "#059669",
  greenSoft: "#D1FAE5",
  amber: "#B45309",
  amberSoft: "#FEF3C7",
  red: "#DC2626",
};

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Pill({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export function Button({ title, onPress, tone = "brand" }: { title: string; onPress: () => void; tone?: "brand" | "danger" | "soft" }) {
  const bg = { brand: C.brand, danger: C.red, soft: C.brandSoft }[tone];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[s.buttonText, tone === "soft" && { color: C.brand }]}>{title}</Text>
    </Pressable>
  );
}

const icons = new Map<string, string | null>();

export function AppIcon({ packageName, size = 44 }: { packageName: string; size?: number }) {
  const [loaded, setLoaded] = useState<{ packageName: string; uri: string | null }>();
  const uri = icons.get(packageName) ?? (loaded?.packageName === packageName ? loaded.uri : null);
  const isWeb = Platform.OS === "web";
  
  useEffect(() => {
    if (isWeb || !Guard) return;
    if (icons.has(packageName)) return;
    Guard?.getIcon(packageName).then((value) => {
      icons.set(packageName, value);
      setLoaded({ packageName, uri: value });
    }, () => {});
  }, [packageName, isWeb]);
  
  return uri ? (
    <Image source={{ uri }} style={{ width: size, height: size }} />
  ) : (
    <View style={[s.iconFallback, { width: size, height: size }]}>
      <Ionicons name="apps" size={size / 2} color={C.muted} />
    </View>
  );
}

export function AppRow({ app, subtitle, onPress, right }: { app: DeviceApp; subtitle?: string; onPress: () => void; right?: ReactNode }) {
  const granted = [...new Set(app.permissions.filter((p) => p.granted).map((p) => categoryOf(p.name).icon))];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]}>
      <AppIcon packageName={app.packageName} />
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle} numberOfLines={1}>{app.label}</Text>
        {subtitle ? (
          <Text style={s.muted} numberOfLines={2}>{subtitle}</Text>
        ) : granted.length ? (
          <View style={s.iconRow}>
            {granted.slice(0, 7).map((name) => (
              <Ionicons key={name} name={name} size={15} color={C.brand} />
            ))}
          </View>
        ) : (
          <Text style={s.muted}>No sensitive access</Text>
        )}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={18} color={C.muted} />}
    </Pressable>
  );
}

export function Empty({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  return (
    <View style={s.empty}>
      <Ionicons name={icon} size={40} color={C.muted} />
      <Text style={s.rowTitle}>{title}</Text>
      <Text style={[s.muted, { textAlign: "center" }]}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, gap: 10, borderWidth: 1, borderColor: C.line },
  pill: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 12, fontWeight: "700" },
  button: { borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  buttonText: { color: "#FFF", fontWeight: "700", fontSize: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.line },
  rowTitle: { fontSize: 15, fontWeight: "600", color: C.ink },
  muted: { fontSize: 13, color: C.muted, lineHeight: 18 },
  iconRow: { flexDirection: "row", gap: 7, marginTop: 4 },
  iconFallback: { alignItems: "center", justifyContent: "center", backgroundColor: C.bg, borderRadius: 10 },
  heading: { fontSize: 13, fontWeight: "700", color: C.muted, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 8 },
  empty: { alignItems: "center", gap: 8, padding: 40 },
});
