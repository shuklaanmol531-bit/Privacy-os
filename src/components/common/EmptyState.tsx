import { View as RNView, Text as RNText } from 'react-native';
import { Button } from './Button';

type EmptyStateProps = {
  icon?: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  size?: 'sm' | 'md' | 'lg';
};

/**
 * EmptyState Component
 * 
 * Empty state illustration with message and optional action button.
 * Used for onboarding, no results, or error states.
 * 
 * @param icon - Optional icon/illustration
 * @param title - Main empty state heading
 * @param message - Descriptive message
 * @param actionLabel - Optional button label
 * @param onAction - Optional button action
 * @param size - Container size
 */
export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  size = 'md',
}: EmptyStateProps) {
  const sizeMap = {
    sm: { container: 'py-8', icon: 'h-16 w-16', title: 'text-lg', message: 'text-sm' },
    md: { container: 'py-12', icon: 'h-24 w-24', title: 'text-2xl', message: 'text-base' },
    lg: { container: 'py-16', icon: 'h-32 w-32', title: 'text-3xl', message: 'text-lg' },
  };

  const style = sizeMap[size];

  return (
    <RNView className={`flex items-center justify-center gap-4 ${style.container} px-6`}>
      {icon && (
        <RNView className={`${style.icon} flex items-center justify-center opacity-50`}>
          {icon}
        </RNView>
      )}
      <RNView className="gap-2 items-center">
        <RNText className={`${style.title} font-bold text-slate-100 text-center`}>
          {title}
        </RNText>
        <RNText className={`${style.message} text-slate-400 text-center`}>
          {message}
        </RNText>
      </RNView>
      {actionLabel && onAction && (
        <RNView className="mt-4 w-full">
          <Button label={actionLabel} onPress={onAction} variant="primary" />
        </RNView>
      )}
    </RNView>
  );
}
