import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, Switch, Text, View } from "react-native";
import Guard from "../../../modules/privacy-guard";
import { AppIcon, Button, C, Card, Empty, Pill, s } from "../../components/ui";
import { accessState, groupPermissions, type AccessState } from "../../lib/categories";
import { useStore } from "../../lib/store";

const LABELS: Record<AccessState, [string, string, string]> = {
  enforced: ["Locked by Android", C.green, C.greenSoft],
  off: ["Off", C.green, C.greenSoft],
  pending: ["Still on", C.amber, C.amberSoft],
  allowed: ["Allowed", C.brand, C.brandSoft],
};

export default function AppAccess() {
  const { pkg } = useLocalSearchParams<{ pkg: string }>();
  const { apps, rules, loading, setRule } = useStore();
  const app = apps.find((a) => a.packageName === pkg);

  if (!app) {
    return <Empty icon="help-circle" title={loading ? "Scanning..." : "App not found"} text={pkg} />;
  }
  const groups = groupPermissions(app);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Card style={{ alignItems: "center" }}>
        <AppIcon packageName={app.packageName} size={72} />
        <Text style={{ fontSize: 20, fontWeight: "800", color: C.ink }}>{app.label}</Text>
        <Text style={s.muted}>{app.packageName}{app.version ? `  •  ${app.version}` : ""}</Text>
      </Card>

      {app.targetSdk < 23 && (
        <Card><Text style={{ color: C.amber }}>This is a very old app. Android cannot lock its permissions.</Text></Card>
      )}

      {groups.length === 0 ? (
        <Empty icon="checkmark-circle" title="No sensitive permissions" text="This app does not ask for any." />
      ) : (
        <Text style={s.heading}>Switch on to block</Text>
      )}
      {groups.map(({ category, permissions }) => {
        const ruled = rules[app.packageName]?.includes(category.id) ?? false;
        const [label, color, bg] = LABELS[accessState(permissions, ruled)];
        return (
          <View key={category.id} style={s.row}>
            <Ionicons name={category.icon} size={24} color={C.brand} />
            <View style={{ flex: 1, gap: 4, alignItems: "flex-start" }}>
              <Text style={s.rowTitle}>{category.label}</Text>
              <Pill label={label} color={color} bg={bg} />
            </View>
            <Switch
              value={ruled}
              onValueChange={(value) => void setRule(app, category.id, value)}
              trackColor={{ true: C.brand, false: C.line }}
              accessibilityLabel={`Block ${category.label}`}
            />
          </View>
        );
      })}

      <Button tone="soft" title="Open Android settings for this app" onPress={() => void Guard?.openAppSettings(app.packageName)} />
    </ScrollView>
  );
}
