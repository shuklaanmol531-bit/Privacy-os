/**
 * NativeWind TypeScript Declarations
 * 
 * Extends React Native components to support className prop
 * Required for TypeScript strict mode with NativeWind 4.x
 */

declare module 'react-native' {
  interface ViewProps {
    className?: string;
  }

  interface TextProps {
    className?: string;
  }

  interface PressableProps {
    className?: string;
  }

  interface ScrollViewProps {
    className?: string;
  }

  interface ImageProps {
    className?: string;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface FlatListProps<_ItemT> {
    className?: string;
  }

  interface TextInputProps {
    className?: string;
  }

  interface ModalProps {
    className?: string;
  }

  interface ActivityIndicatorProps {
    className?: string;
  }

  interface SafeAreaViewProps {
    className?: string;
  }
}

export {};
