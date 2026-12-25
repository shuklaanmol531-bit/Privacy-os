import { Modal as RNModal, View as RNView, Text as RNText, Pressable as RNPressable, type ModalProps as RNModalProps } from 'react-native';

type ModalProps = RNModalProps & {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  closeButton?: boolean;
};

/**
 * Modal Component
 * 
 * Dialog modal with header, body, and footer sections.
 * Features smooth animations and premium cybersecurity styling.
 * 
 * @param visible - Show/hide the modal
 * @param onClose - Callback when modal closes
 * @param title - Optional modal title
 * @param footer - Optional footer content (actions)
 * @param size - Modal width: sm, md, lg
 * @param closeButton - Show close button in header
 */
export function Modal({
  visible,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeButton = true,
  ...props
}: ModalProps) {
  const sizeStyles = {
    sm: 'w-5/6 max-w-xs',
    md: 'w-5/6 max-w-md',
    lg: 'w-5/6 max-w-lg',
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      {...props}
    >
      <RNPressable
        className="flex-1 bg-black/70 justify-center items-center"
        onPress={onClose}
      >
        <RNPressable
          className={`${sizeStyles[size]} bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl shadow-black overflow-hidden`}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {title && (
            <RNView className="flex flex-row items-center justify-between border-b border-slate-800 px-6 py-4">
              <RNText className="text-lg font-bold text-slate-100 flex-1">
                {title}
              </RNText>
              {closeButton && (
                <RNPressable
                  onPress={onClose}
                  className="p-1 active:bg-slate-800 rounded transition-colors"
                >
                  <RNText className="text-2xl text-slate-400">×</RNText>
                </RNPressable>
              )}
            </RNView>
          )}

          {/* Body */}
          <RNView className="px-6 py-4 max-h-96">
            {children}
          </RNView>

          {/* Footer */}
          {footer && (
            <RNView className="border-t border-slate-800 px-6 py-4 bg-slate-950/50">
              {footer}
            </RNView>
          )}
        </RNPressable>
      </RNPressable>
    </RNModal>
  );
}
