import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { backgroundGradient } from '@/lib/theme';

type ScreenBackgroundProps = {
  children: ReactNode;
  className?: string;
};

/**
 * The Field background: a soft blush → cream → sage gradient, top to bottom.
 * Wrap each screen's content in this. `bg-bg` is the solid fallback underneath.
 */
export function ScreenBackground({ children, className = '' }: ScreenBackgroundProps) {
  return (
    <View className={`flex-1 bg-bg ${className}`}>
      <LinearGradient
        colors={backgroundGradient}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}
