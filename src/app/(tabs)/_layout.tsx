import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { C } from "../../components/ui";

const TABS = [
  ["index", "Overview", "shield-checkmark"],
  ["apps", "Apps", "apps"],
  ["rules", "Rules", "lock-closed"],
  ["setup", "Setup", "settings"],
] as const;

export default function TabLayout() {
  const isWeb = Platform.OS === "web";
  
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.navy },
        headerTintColor: "#FFF",
        tabBarActiveTintColor: C.brand,
        tabBarInactiveTintColor: C.muted,
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ 
            title, 
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icon as any} color={color as string} size={size} />
            )
          }}
        />
      ))}
    </Tabs>
  );
}
