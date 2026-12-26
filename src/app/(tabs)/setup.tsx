import { Alert, ScrollView, Text } from "react-native";
import { Button, C, Card, s } from "../../components/ui";
import { useStore } from "../../lib/store";

export default function Setup() {
  const { status, refresh, release } = useStore();
  const command = `adb shell dpm set-device-owner ${status?.adminComponent ?? ""}`;

  if (status?.isDeviceOwner) {
    return (
      <ScrollView style={s.screen} contentContainerStyle={s.content}>
        <Card>
          <Text style={s.rowTitle}>Enforcement is on</Text>
          <Text style={s.muted}>
            Android locks every permission you block. Before uninstalling PrivacyOS, release control here.
          </Text>
          <Button
            tone="danger"
            title="Release control and remove all rules"
            onPress={() =>
              Alert.alert("Release control?", "All blocks are lifted and your rules are deleted.", [
                { text: "Cancel", style: "cancel" },
                { text: "Release", style: "destructive", onPress: () => void release() },
              ])
            }
          />
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Card>
        <Text style={s.rowTitle}>Turn on automatic blocking</Text>
        <Text style={s.muted}>
          Android only lets a Device Owner app change other apps&apos; permissions. You set this once from a computer.
        </Text>
        <Text style={s.muted}>
          1. Back up your phone. Remove all accounts (Settings, Accounts) and any work profile or second user. You can
          add the accounts back afterwards.{"\n"}
          2. Enable Developer options and USB debugging, then connect the phone to a computer with Android platform
          tools.{"\n"}
          3. Run this command:
        </Text>
        <Text selectable style={{ fontFamily: "monospace", color: C.brand }}>{command}</Text>
        <Button title="I ran it, check again" onPress={() => void refresh()} />
      </Card>
      <Card>
        <Text style={s.rowTitle}>Without setup</Text>
        <Text style={s.muted}>
          Scanning works fully. To block, PrivacyOS opens the app&apos;s settings for you and then checks that the
          permission is really off.
        </Text>
      </Card>
    </ScrollView>
  );
}
