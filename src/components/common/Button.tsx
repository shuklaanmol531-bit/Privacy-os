import { Pressable as RNPressable, Text as RNText, ActivityIndicator, type PressableProps } from 'react-native';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  label: string;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
};

/**
 * Button Component
 * 
 * Premium interactive button with multiple variants and sizes.
 * Features smooth transitions and cybersecurity-themed aesthetics.
 * 
 * @param variant - Style: primary (electric blue), secondary (violet), outline, ghost
 * @param size - Dimensions: sm, md, lg
 * @param loading - Show spinner and disable interaction
 * @param icon - Optional icon element (rendered before label)
 */
export function Button({
  variant = 'primary',
  size = 'md',
  label,
  icon,
  loading = false,
  disabled = false,
  onPress,
  style,
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary: 'bg-blue-500',
    secondary: 'bg-violet-600',
    outline: 'border-2 border-blue-400',
    ghost: 'bg-transparent',
  };

  const sizeStyles = {
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
  };

  const textSizeStyles = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const textColorStyles = {
    primary: 'text-white',
    secondary: 'text-white',
    outline: 'text-blue-400',
    ghost: 'text-blue-400',
  };

  const isDisabled = disabled || loading;
  const baseClass = `flex flex-row items-center justify-center rounded-xl transition-all duration-300 gap-2 ${
    isDisabled ? 'opacity-50' : ''
  }`;
  const className = `${baseClass} ${variantStyles[variant]} ${sizeStyles[size]}`;

  return (
    <RNPressable
      className={className}
      onPress={onPress}
      disabled={isDisabled}
      style={style}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="#0ea5e9" size="small" />
      ) : icon ? (
        icon
      ) : null}
      <RNText className={`font-semibold ${textSizeStyles[size]} ${textColorStyles[variant]}`}>
        {label}
      </RNText>
    </RNPressable>
  );
}
