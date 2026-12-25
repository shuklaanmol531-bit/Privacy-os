import { Modal, View as RNView, Text as RNText, Pressable as RNPressable } from 'react-native';

export type ActionSheetItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  onPress: () => void;
};

type ActionSheetProps = {
  visible: boolean;
  items: ActionSheetItem[];
  title?: string;
  onClose: () => void;
};

/**
 * ActionSheet Component
 * 
 * Slide-up menu for actions with optional title and icon support.
 * Premium cybersecurity aesthetic with smooth animations.
 * 
 * @param visible - Show/hide the action sheet
 * @param items - Array of action items with labels and handlers
 * @param title - Optional title at top
 * @param onClose - Callback when sheet closes
 */
export function ActionSheet({
  visible,
  items,
  title,
  onClose,
}: ActionSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <RNPressable
        className="flex-1 bg-black/50"
        onPress={onClose}
      />
      <RNView className="bg-slate-900 rounded-t-3xl border-t border-slate-700 shadow-2xl shadow-black">
        {title && (
          <RNView className="border-b border-slate-800 px-6 py-4">
            <RNText className="text-lg font-bold text-slate-100">{title}</RNText>
          </RNView>
        )}
        <RNView className="divide-y divide-slate-800">
          {items.map((item) => (
            <RNPressable
              key={item.id}
              className="px-6 py-4 active:bg-slate-800/50 transition-colors duration-200 flex flex-row items-center gap-3"
              onPress={() => {
                item.onPress();
                onClose();
              }}
            >
              {item.icon && <RNView>{item.icon}</RNView>}
              <RNText
                className={`text-base font-medium ${
                  item.destructive
                    ? 'text-red-400'
                    : 'text-blue-400'
                }`}
              >
                {item.label}
              </RNText>
            </RNPressable>
          ))}
        </RNView>
        <RNPressable
          className="bg-slate-800 m-4 py-3 rounded-xl active:bg-slate-700 transition-colors duration-200"
          onPress={onClose}
        >
          <RNText className="text-center text-slate-100 font-semibold">Cancel</RNText>
        </RNPressable>
      </RNView>
    </Modal>
  );
}
