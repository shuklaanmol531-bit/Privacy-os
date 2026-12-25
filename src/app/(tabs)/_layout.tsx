/**
 * Bottom Tab Navigation Layout
 * Expo Router configuration for 5-tab navigation
 * Routes: Home, Assistant, Apps, Policies, Settings
 */

import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

import { CustomTabBar } from '@/components/custom-tab-bar';
import { COLORS } from '@/constants';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        sceneStyle: styles.scene,
      }}
      tabBar={(props) => <TabBarWrapper {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          href: '/' as any,
        }}
      />

      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Assistant',
          href: '/assistant' as any,
        }}
      />

      <Tabs.Screen
        name="applications"
        options={{
          title: 'Apps',
          href: '/applications' as any,
        }}
      />

      <Tabs.Screen
        name="policies"
        options={{
          title: 'Policies',
          href: '/policies' as any,
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          href: '/settings' as any,
        }}
      />
    </Tabs>
  );
}

function TabBarWrapper(props: any) {
  const { state, navigation } = props;
  const TAB_ICONS: Record<string, 'house' | 'message-square' | 'grid' | 'shield' | 'settings'> = {
    index: 'house',
    assistant: 'message-square',
    applications: 'grid',
    policies: 'shield',
    settings: 'settings',
  };

  const TAB_LABELS: Record<string, string> = {
    index: 'Home',
    assistant: 'Assistant',
    applications: 'Apps',
    policies: 'Policies',
    settings: 'Settings',
  };

  const tabs = state.routes.map((route: any, index: number) => ({
    name: route.name,
    label: TAB_LABELS[route.name] || route.name,
    icon: TAB_ICONS[route.name] || 'grid',
    onPress: () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!event.defaultPrevented) {
        navigation.navigate({ name: route.name, merge: true });
      }
    },
    isFocused: state.index === index,
  }));

  return <CustomTabBar tabs={tabs} />;
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.dark.bg,
    borderTopColor: COLORS.dark.border,
    borderTopWidth: 1,
  },
  scene: {
    backgroundColor: COLORS.dark.bg,
  },
});
