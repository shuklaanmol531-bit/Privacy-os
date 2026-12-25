/**
 * Custom Tab Bar Component
 * Premium dark-themed bottom tab navigation with smooth transitions
 */

import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '@/constants';

type TabIconType = 'house' | 'message-square' | 'grid' | 'shield' | 'settings';

interface Tab {
  name: string;
  label: string;
  icon: TabIconType;
  onPress: () => void;
  isFocused: boolean;
}

interface CustomTabBarProps {
  tabs: Tab[];
}

const TAB_ICONS: Record<TabIconType, string> = {
  'house': '🏠',
  'message-square': '💬',
  'grid': '📱',
  'shield': '🛡️',
  'settings': '⚙️',
};

export function CustomTabBar({ tabs }: CustomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, SPACING.MD) },
      ]}
    >
      <View style={styles.tabBarWrapper}>
        <View style={styles.divider} />
        
        <View style={styles.tabsContainer}>
          {tabs.map((tab, index) => (
            <TabBarItem
              key={tab.name}
              tab={tab}
              isFirst={index === 0}
              isLast={index === tabs.length - 1}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

interface TabBarItemProps {
  tab: Tab;
  isFirst: boolean;
  isLast: boolean;
}

function TabBarItem({ tab, isFirst, isLast }: TabBarItemProps) {
  return (
    <TouchableOpacity
      onPress={tab.onPress}
      style={[
        styles.tab,
        isFirst && styles.tabFirst,
        isLast && styles.tabLast,
      ]}
      activeOpacity={0.6}
    >
      <View
        style={[
          styles.tabContent,
          tab.isFocused && styles.tabContentActive,
        ]}
      >
        <Text
          style={[
            styles.tabIcon,
            {
              color: tab.isFocused ? COLORS.primary.main : COLORS.dark.textMuted,
            },
          ]}
        >
          {TAB_ICONS[tab.icon] || '◉'}
        </Text>
        
        <Text
          style={[
            styles.tabLabel,
            {
              color: tab.isFocused ? COLORS.primary.main : COLORS.dark.textMuted,
              fontWeight: tab.isFocused ? '700' : '500',
            },
          ]}
        >
          {tab.label}
        </Text>

        {tab.isFocused && <View style={styles.tabIndicator} />}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.dark.bg,
    borderTopColor: COLORS.dark.border,
    borderTopWidth: 1,
  },
  tabBarWrapper: {
    paddingHorizontal: SPACING.MD,
    paddingTop: SPACING.MD,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.dark.border,
    marginBottom: SPACING.MD,
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.SM,
    alignItems: 'center',
  },
  tabFirst: {
    marginLeft: -SPACING.SM,
  },
  tabLast: {
    marginRight: -SPACING.SM,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.XS,
    paddingVertical: SPACING.XS,
    paddingHorizontal: SPACING.SM,
    borderRadius: 8,
    transitionProperty: 'background-color',
    transitionDuration: '200ms',
  },
  tabContentActive: {
    backgroundColor: COLORS.primary.main + '15',
  },
  tabIcon: {
    fontSize: 20,
    transitionProperty: 'color',
    transitionDuration: '200ms',
  },
  tabLabel: {
    fontSize: 11,
    transitionProperty: 'color',
    transitionDuration: '200ms',
    textTransform: 'capitalize',
  },
  tabIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary.main,
    marginTop: 2,
  },
});
