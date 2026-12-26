import { Alert } from "react-native";

/**
 * Cross-platform alert helper
 * On web, React Native's Alert.alert doesn't work, so we use window.alert/confirm
 * On native, we use the standard Alert API
 */

export interface AlertOptions {
  title: string;
  message?: string;
  buttons?: {
    text: string;
    onPress?: () => void;
    style?: "default" | "cancel" | "destructive";
  }[];
}

/**
 * Show an alert dialog
 * On web, shows browser alert or confirm
 * On native, uses React Native Alert
 */
export function showAlert(options: AlertOptions): void {
  const { title, message, buttons = [] } = options;

  // On web, fall back to browser APIs
  if (typeof window !== "undefined") {
    if (buttons.length === 0) {
      // Simple alert
      window.alert(`${title}\n${message || ""}`);
    } else if (buttons.length === 1) {
      // Single button alert
      window.alert(`${title}\n${message || ""}`);
      buttons[0].onPress?.();
    } else {
      // For multiple buttons, use confirm (yes/no) or just show alert
      const defaultButton = buttons.find((b) => b.style !== "cancel") || buttons[0];

      window.alert(`${title}\n${message || ""}`);
      defaultButton.onPress?.();
    }
  } else {
    // Native: use React Native Alert
    Alert.alert(
      title,
      message,
      buttons.map((btn) => ({
        text: btn.text,
        onPress: btn.onPress,
        style: btn.style,
      }))
    );
  }
}

/**
 * Show a confirmation dialog
 * Returns a promise that resolves to true if confirmed, false if cancelled
 */
export function showConfirm(title: string, message?: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined") {
      // On web, use confirm dialog
      const confirmed = window.confirm(`${title}\n${message || ""}`);
      resolve(confirmed);
    } else {
      // On native, use Alert with two buttons
      Alert.alert(title, message, [
        { text: "Cancel", onPress: () => resolve(false), style: "cancel" },
        { text: "Confirm", onPress: () => resolve(true) },
      ]);
    }
  });
}

/**
 * Show a success message
 */
export function showSuccess(title: string, message?: string): void {
  showAlert({
    title,
    message,
    buttons: [{ text: "OK" }],
  });
}

/**
 * Show an error message
 */
export function showError(title: string, message?: string): void {
  showAlert({
    title,
    message,
    buttons: [{ text: "OK", style: "destructive" }],
  });
}
