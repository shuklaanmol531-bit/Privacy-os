import { TextInput as RNTextInput, type TextInputProps, View as RNView, Text as RNText } from 'react-native';
import { useState } from 'react';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'filled' | 'flat';
  size?: 'sm' | 'md' | 'lg';
  helperText?: string;
};

/**
 * Input Component
 * 
 * Text input with error states, optional icon support, and label.
 * Features premium styling and accessibility considerations.
 * 
 * @param label - Optional label above input
 * @param error - Error message below input (shows error state)
 * @param icon - Optional icon element
 * @param variant - Input style: default (outline), filled, flat
 * @param size - Input dimensions
 */
export function Input({
  label,
  error,
  icon,
  variant = 'default',
  size = 'md',
  helperText,
  style,
  placeholderTextColor = '#64748b',
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);

  const variantStyles = {
    default: `bg-slate-900 border ${error ? 'border-red-500' : focused ? 'border-blue-500' : 'border-slate-700'}`,
    filled: `bg-slate-800 border ${error ? 'border-red-500' : focused ? 'border-blue-500' : 'border-slate-700'}`,
    flat: `bg-slate-800/50 border-b-2 ${error ? 'border-b-red-500' : focused ? 'border-b-blue-500' : 'border-b-slate-700'}`,
  };

  const sizeStyles = {
    sm: 'px-2 py-2 text-sm',
    md: 'px-3 py-3 text-base',
    lg: 'px-4 py-4 text-lg',
  };

  const className = `${variantStyles[variant]} ${sizeStyles[size]} rounded-lg text-slate-100 transition-all duration-200 ${
    icon ? 'pl-10' : ''
  }`;

  return (
    <RNView className="w-full">
      {label && (
        <RNText className="text-sm font-semibold text-slate-300 mb-2">{label}</RNText>
      )}
      <RNView className="relative">
        {icon && (
          <RNView className="absolute left-3 top-3 z-10 flex items-center justify-center">
            {icon}
          </RNView>
        )}
        <RNTextInput
          className={className}
          placeholderTextColor={placeholderTextColor}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[{ color: '#e2e8f0' }, style]}
          {...props}
        />
      </RNView>
      {error && (
        <RNText className="text-xs text-red-400 mt-1">{error}</RNText>
      )}
      {helperText && !error && (
        <RNText className="text-xs text-slate-400 mt-1">{helperText}</RNText>
      )}
    </RNView>
  );
}
