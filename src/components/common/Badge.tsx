import { View as RNView, Text as RNText } from 'react-native';

export type BadgeStatus = 'pending' | 'verified' | 'failed' | 'unsupported';

type BadgeProps = {
  status: BadgeStatus;
  label?: string;
  size?: 'sm' | 'md';
};

/**
 * Badge Component
 * 
 * Status indicator badge with cybersecurity-themed colors.
 * Shows policy or permission status at a glance.
 * 
 * @param status - Badge type: pending (yellow), verified (green), failed (red), unsupported (gray)
 * @param label - Optional custom label (defaults to status name)
 * @param size - Badge dimensions
 */
export function Badge({ status, label, size = 'md' }: BadgeProps) {
  const statusStyles = {
    pending: {
      bg: 'bg-amber-500/20',
      border: 'border-amber-500/50',
      text: 'text-amber-300',
    },
    verified: {
      bg: 'bg-emerald-500/20',
      border: 'border-emerald-500/50',
      text: 'text-emerald-300',
    },
    failed: {
      bg: 'bg-red-500/20',
      border: 'border-red-500/50',
      text: 'text-red-300',
    },
    unsupported: {
      bg: 'bg-slate-500/20',
      border: 'border-slate-500/50',
      text: 'text-slate-300',
    },
  };

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  };

  const styles = statusStyles[status];
  const statusLabel = label || status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <RNView className={`${styles.bg} ${styles.border} border rounded-full ${sizeStyles[size]} flex items-center justify-center`}>
      <RNText className={`${styles.text} font-semibold`}>{statusLabel}</RNText>
    </RNView>
  );
}
