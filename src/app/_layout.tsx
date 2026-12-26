import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import Guard from "../../modules/privacy-guard";
import { C, Empty, s } from "../components/ui";
import { StoreProvider } from "../lib/store";
import { View } from "react-native";

export default function RootLayout() {
  // Allow web to show the app, only block non-web platforms without Guard
  const isWeb = Platform.OS === "web";
  const shouldBlock = !isWeb && !Guard;

  if (shouldBlock) {
    return (
      <View style={[s.screen, { justifyContent: "center" }]}>
        <Empty
          icon="logo-android"
          title="Android app build required"
          text="PrivacyOS reads installed apps through native Android code. It does not run in Expo Go, a browser or on iPhone."
        />
      </View>
    );
  }

  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.navy },
          headerTintColor: "#FFF",
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="app/[pkg]" options={{ title: "App access" }} />
      </Stack>
    </StoreProvider>
  );
}
