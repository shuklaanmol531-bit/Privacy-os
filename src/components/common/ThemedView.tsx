import { View as RNView, type ViewProps } from 'react-native';

type ThemedViewProps = ViewProps & {
  variant?: 'default' | 'card' | 'section' | 'container';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'none' | 'md' | 'lg' | 'xl' | '2xl';
  borderColor?: 'default' | 'muted' | 'accent';
  withBorder?: boolean;
};

/**
 * ThemedView Component
 * 
 * Base container component with theme-aware styling.
 * Provides consistent background, border, and spacing patterns.
 * 
 * @param variant - Layout variant: default (bg), card (glass), section, container
 * @param padding - Internal spacing: none, sm, md, lg
 * @param rounded - Border radius: none, md, lg, xl, 2xl
 * @param withBorder - Add subtle border for definition
 */
export function ThemedView({
  variant = 'default',
  padding = 'md',
  rounded = 'lg',
  borderColor = 'default',
  withBorder = false,
  style,
  ...props
}: ThemedViewProps) {
  const variantStyles = {
    default: 'bg-slate-950',
    card: 'bg-slate-900/50 backdrop-blur-sm',
    section: 'bg-slate-900/30',
    container: 'bg-slate-950 p-4',
  };

  const paddingStyles = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
  };

  const roundedStyles = {
    none: '',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
  };

  const borderMap = {
    default: 'border-slate-700',
    muted: 'border-slate-800',
    accent: 'border-blue-500/30',
  };

  const borderClass = withBorder ? `border ${borderMap[borderColor]}` : '';
  
  const className = `${variantStyles[variant]} ${paddingStyles[padding]} ${roundedStyles[rounded]} ${borderClass}`;

  return (
    <RNView
      className={className}
      style={style}
      {...props}
    />
  );
}
