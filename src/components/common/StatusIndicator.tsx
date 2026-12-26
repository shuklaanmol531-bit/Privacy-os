import { View as RNView, Text as RNText } from 'react-native';

export type StatusType = 'active' | 'pending' | 'error' | 'disabled' | 'verified';

type StatusIndicatorProps = {
  status: StatusType;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
};

/**
 * StatusIndicator Component
 * 
 * Shows policy/permission status with animated dot and color coding.
 * Premium cybersecurity aesthetic with clear visual states.
 * 
 * @param status - Current status: active, pending, error, disabled, verified
 * @param label - Optional status label
 * @param size - Indicator dimensions
 * @param showLabel - Display status text next to dot
 */
export function StatusIndicator({
  status,
  label,
  size = 'md',
  showLabel = true,
}: StatusIndicatorProps) {
  const statusMap = {
    active: {
      dot: 'bg-emerald-500',
      glow: 'shadow-emerald-500/50',
      text: 'text-emerald-300',
      label: 'Active',
    },
    pending: {
      dot: 'bg-amber-500',
      glow: 'shadow-amber-500/50',
      text: 'text-amber-300',
      label: 'Pending',
    },
    error: {
      dot: 'bg-red-500',
      glow: 'shadow-red-500/50',
      text: 'text-red-300',
      label: 'Error',
    },
    disabled: {
      dot: 'bg-slate-500',
      glow: 'shadow-slate-500/50',
      text: 'text-slate-300',
      label: 'Disabled',
    },
    verified: {
      dot: 'bg-blue-500',
      glow: 'shadow-blue-500/50',
      text: 'text-blue-300',
      label: 'Verified',
    },
  };

  const sizeMap = {
    sm: 'h-2 w-2',
    md: 'h-3 w-3',
    lg: 'h-4 w-4',
  };

  const statusStyle = statusMap[status];
  const displayLabel = label || statusStyle.label;

  if (!showLabel) {
    return (
      <RNView
        className={`${sizeMap[size]} ${statusStyle.dot} rounded-full shadow-lg ${statusStyle.glow}`}
      />
    );
  }

  return (
    <RNView className="flex flex-row items-center gap-2">
      <RNView
        className={`${sizeMap[size]} ${statusStyle.dot} rounded-full shadow-lg ${statusStyle.glow}`}
      />
      <RNText className={`text-sm font-medium ${statusStyle.text}`}>
        {displayLabel}
      </RNText>
    </RNView>
  );
}
