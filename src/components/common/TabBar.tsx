import { View as RNView, Pressable as RNPressable, Text as RNText } from 'react-native';

export type TabItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number;
};

type TabBarProps = {
  tabs: TabItem[];
  activeTabId: string;
  onTabPress: (tabId: string) => void;
  variant?: 'default' | 'minimal';
};

/**
 * TabBar Component
 * 
 * Custom bottom tab bar with optional badges and icons.
 * Premium cybersecurity styling with smooth transitions.
 * 
 * @param tabs - Tab configuration with labels and icons
 * @param activeTabId - Currently active tab ID
 * @param onTabPress - Callback when tab is pressed
 * @param variant - TabBar style: default (labels+icons), minimal (icons only)
 */
export function TabBar({
  tabs,
  activeTabId,
  onTabPress,
  variant = 'default',
}: TabBarProps) {
  return (
    <RNView className="bg-slate-950 border-t border-slate-800 flex flex-row items-center justify-around px-2 py-3">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTabId;

        return (
          <RNPressable
            key={tab.id}
            className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all duration-200 ${
              isActive ? 'bg-slate-800' : ''
            }`}
            onPress={() => onTabPress(tab.id)}
          >
            <RNView className="relative">
              {tab.icon && (
                <RNView
                  className={`transition-all duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-60'
                  }`}
                >
                  {tab.icon}
                </RNView>
              )}
              {tab.badge !== undefined && tab.badge > 0 && (
                <RNView className="absolute -top-2 -right-2 bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
                  <RNText className="text-xs font-bold text-white">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </RNText>
                </RNView>
              )}
            </RNView>
            {variant === 'default' && (
              <RNText
                className={`text-xs font-semibold transition-colors duration-200 ${
                  isActive ? 'text-blue-400' : 'text-slate-400'
                }`}
              >
                {tab.label}
              </RNText>
            )}
          </RNPressable>
        );
      })}
    </RNView>
  );
}
