import { View as RNView, type ViewProps } from 'react-native';

type CardProps = ViewProps & {
  elevation?: 'none' | 'sm' | 'md' | 'lg';
  variant?: 'default' | 'glass' | 'dark';
  children: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  onPress?: () => void;
  pressable?: boolean;
};

/**
 * Card Component
 * 
 * Glass-like container for content with optional elevation effects.
 * Premium cybersecurity aesthetic with customizable styling.
 * 
 * @param elevation - Shadow depth: none, sm, md, lg
 * @param variant - Card style: default, glass (frosted), dark
 * @param padding - Internal spacing
 * @param pressable - Make card interactive
 */
export function Card({
  elevation = 'md',
  variant = 'glass',
  children,
  padding = 'md',
  onPress,
  pressable = false,
  style,
  ...props
}: CardProps) {
  const variantStyles = {
    default: 'bg-slate-900 border border-slate-800',
    glass: 'bg-slate-900/50 backdrop-blur-md border border-slate-700/50',
    dark: 'bg-slate-950 border border-slate-800/50',
  };

  const elevationStyles = {
    none: '',
    sm: 'shadow-md',
    md: 'shadow-lg shadow-blue-500/10',
    lg: 'shadow-2xl shadow-blue-500/20',
  };

  const paddingStyles = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const className = `${variantStyles[variant]} ${elevationStyles[elevation]} ${paddingStyles[padding]} rounded-2xl transition-all duration-300 ${
    pressable ? 'active:opacity-80 active:scale-98' : ''
  }`;

  return (
    <RNView
      className={className}
      style={style}
      {...props}
    >
      {children}
    </RNView>
  );
}
