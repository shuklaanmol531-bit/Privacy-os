import { View as RNView, Text as RNText } from 'react-native';

type PermissionTagProps = {
  permission: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'compact';
  dangerous?: boolean;
};

/**
 * PermissionTag Component
 * 
 * Display a permission with optional icon and name.
 * Visual indicator for dangerous permissions.
 * 
 * @param permission - Permission name or display label
 * @param icon - Optional icon element
 * @param variant - Display style: default (with label), compact (icon only)
 * @param dangerous - Highlight as sensitive permission
 */
export function PermissionTag({
  permission,
  icon,
  variant = 'default',
  dangerous = false,
}: PermissionTagProps) {
  const baseClass = `flex flex-row items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
    dangerous
      ? 'bg-red-500/20 border border-red-500/50'
      : 'bg-blue-500/20 border border-blue-500/50'
  }`;

  if (variant === 'compact' && icon) {
    return (
      <RNView className={`${baseClass} px-2 py-2`}>
        {icon}
      </RNView>
    );
  }

  return (
    <RNView className={baseClass}>
      {icon && <RNView className="flex items-center justify-center">{icon}</RNView>}
      <RNText className={`text-sm font-medium ${dangerous ? 'text-red-300' : 'text-blue-300'}`}>
        {permission}
      </RNText>
    </RNView>
  );
}
