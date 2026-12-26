import { View as RNView, Animated, Easing } from 'react-native';
import { useEffect, useRef } from 'react';

type LoadingSpinnerProps = {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  fullScreen?: boolean;
};

/**
 * LoadingSpinner Component
 * 
 * Animated loader with customizable size and color.
 * Premium cybersecurity aesthetic with smooth rotation.
 * 
 * @param size - Spinner dimensions: sm, md, lg
 * @param color - Accent color: primary (blue), secondary (violet), white
 * @param fullScreen - Center on full screen
 */
export function LoadingSpinner({
  size = 'md',
  color = 'primary',
  fullScreen = false,
}: LoadingSpinnerProps) {
  const spinValueRef = useRef(new Animated.Value(0));

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(spinValueRef.current, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    spin.start();
    return () => spin.stop();
  }, []);

  // eslint-disable-next-line react-hooks/refs
  const spin = spinValueRef.current.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const sizeStyles = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  const colorMap = {
    primary: { border: 'border-blue-500', bg: 'border-blue-500/30' },
    secondary: { border: 'border-violet-500', bg: 'border-violet-500/30' },
    white: { border: 'border-white', bg: 'border-white/30' },
  };

  const colorStyles = colorMap[color];

  const spinnerView = (
    <Animated.View
      style={{
        transform: [{ rotate: spin }],
      }}
      className={`${sizeStyles[size]} rounded-full border-t-2 ${colorStyles.border} border-r-2 border-b-2 border-l-2 ${colorStyles.bg}`}
    />
  );

  if (fullScreen) {
    return (
      <RNView className="flex-1 justify-center items-center">
        {spinnerView}
      </RNView>
    );
  }

  return spinnerView;
}
