import { Text as RNText, type TextProps } from 'react-native';

export type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';

type ThemedTextProps = TextProps & {
  variant?: TextVariant;
  color?: 'primary' | 'secondary' | 'default' | 'muted' | 'error' | 'success';
  weight?: 'normal' | 'bold' | '600' | '700';
};

/**
 * ThemedText Component
 * 
 * Styled text component with premium cybersecurity aesthetic.
 * Supports multiple typography variants with consistent sizing and colors.
 * 
 * @param variant - Typography style: h1, h2, h3, body, caption, label
 * @param color - Color scheme: primary (electric blue), secondary (violet), default, muted, error, success
 * @param weight - Font weight for text emphasis
 */
export function ThemedText({
  variant = 'body',
  color = 'default',
  weight = 'normal',
  style,
  ...props
}: ThemedTextProps) {
  const variantStyles = {
    h1: 'text-4xl',
    h2: 'text-3xl',
    h3: 'text-2xl',
    body: 'text-base',
    caption: 'text-sm',
    label: 'text-xs',
  };

  const colorStyles = {
    primary: 'text-blue-400',
    secondary: 'text-violet-400',
    default: 'text-slate-100',
    muted: 'text-slate-400',
    error: 'text-red-400',
    success: 'text-emerald-400',
  };

  const weightStyles = {
    normal: 'font-normal',
    bold: 'font-bold',
    '600': 'font-semibold',
    '700': 'font-bold',
  };

  const className = `${variantStyles[variant]} ${colorStyles[color]} ${weightStyles[weight]} tracking-tight`;

  return (
    <RNText
      className={className}
      style={style}
      {...props}
    />
  );
}
