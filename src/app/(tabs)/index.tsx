import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppRow, C, Card, s } from "../../components/ui";
import { CATEGORIES, categoryOf } from "../../lib/categories";
import { useStore } from "../../lib/store";

const TILES = ["location", "camera", "microphone", "contacts", "sms", "files"];

export default function Overview() {
  const { apps, rules, status, loading, error, refresh } = useStore();
  const userApps = apps.filter((a) => !a.isSystem);
  const withAccess = (id: string) =>
    userApps.filter((a) => a.permissions.some((p) => p.granted && categoryOf(p.name).id === id)).length;
  const count = (a: (typeof apps)[number]) =>
    new Set(a.permissions.filter((p) => p.granted).map((p) => categoryOf(p.name).id)).size;
  const top = [...userApps].sort((a, b) => count(b) - count(a)).filter((a) => count(a) > 0).slice(0, 5);
  const ruleCount = Object.values(rules).reduce((n, list) => n + list.length, 0);
  const locked = status?.isDeviceOwner;

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
    >
      {error && <Card><Text style={{ color: C.red }}>Scan failed: {error}</Text></Card>}

      <Pressable style={st.hero} onPress={() => router.push("/setup")}>
        <Ionicons name={locked ? "shield-checkmark" : "shield-half"} size={40} color={locked ? "#34D399" : "#FBBF24"} />
        <Text style={st.heroTitle}>{locked ? "Enforcement is on" : "Guided mode"}</Text>
        <Text style={st.heroText}>
          {locked
            ? "Blocked permissions are locked by Android."
            : "You switch permissions off in Settings. Tap to enable automatic blocking."}
        </Text>
        <View style={st.stats}>
          <Stat value={userApps.length} label="Apps" />
          <Stat value={userApps.filter((a) => count(a) > 0).length} label="With access" />
          <Stat value={ruleCount} label="Rules" />
        </View>
      </Pressable>

      <Text style={s.heading}>Who has access right now</Text>
      <View style={st.grid}>
        {CATEGORIES.filter((c) => TILES.includes(c.id)).map((c) => (
          <Pressable key={c.id} style={st.tile} onPress={() => router.push({ pathname: "/apps", params: { category: c.id } })}>
            <Ionicons name={c.icon} size={22} color={C.brand} />
            <Text style={st.tileValue}>{withAccess(c.id)}</Text>
            <Text style={s.muted}>{c.label}</Text>
          </Pressable>
        ))}
      </View>

      {top.length > 0 && <Text style={s.heading}>Apps with the most access</Text>}
      {top.map((app) => (
        <AppRow key={app.packageName} app={app} onPress={() => router.push(`/app/${app.packageName}`)} />
      ))}
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={st.statValue}>{value}</Text>
      <Text style={st.heroText}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.navy, borderRadius: 20, padding: 20, alignItems: "center", gap: 6 },
  heroTitle: { color: "#FFF", fontSize: 22, fontWeight: "800" },
  heroText: { color: "#B8C2E0", fontSize: 13, textAlign: "center" },
  stats: { flexDirection: "row", marginTop: 12, alignSelf: "stretch" },
  statValue: { color: "#FFF", fontSize: 24, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "31%", flexGrow: 1, backgroundColor: C.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.line, gap: 2 },
  tileValue: { fontSize: 22, fontWeight: "800", color: C.ink },
});
